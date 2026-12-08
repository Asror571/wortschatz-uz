import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  callLlmJson,
  LlmRateLimitError,
  LlmUnavailableError,
  LlmValidationError,
} from "@/packages/api-client";
import {
  extractClientIp,
  hasAllowedBrowserOrigin,
} from "@/lib/security/request";

const requestSchema = z.object({
  text: z.string().trim().min(1).max(1500),
  direction: z.enum(["uz-de", "de-uz"]).default("uz-de"),
  style: z
    .enum(["natural", "formal_sie", "informal_du", "exam_goethe"])
    .default("natural"),
});

const aiTranslateOutputSchema = z.object({
  translation: z.string().min(1),
  noteUz: z.string().default(""),
  alternatives: z.array(z.string()).default([]),
  grammarBreakdownUz: z
    .array(
      z.object({
        part: z.string().min(1),
        roleUz: z.string().min(1),
        explanationUz: z.string().min(1),
      }),
    )
    .default([]),
});

const STYLE_LABELS: Record<string, string> = {
  natural: "Tabiiy kundalik uslub (Natural)",
  formal_sie: "Rasmiy murojaat (Sie — ish/idoralar uchun)",
  informal_du: "Do‘stona norasmiy uslub (du)",
  exam_goethe: "Goethe / telc yozma imtihon uslubi",
};

async function translateViaPublicFallback(
  text: string,
  direction: "uz-de" | "de-uz",
): Promise<string | null> {
  const sl = direction === "uz-de" ? "uz" : "de";
  const tl = direction === "uz-de" ? "de" : "uz";

  // 1. Primary free fallback: MyMemory public translation API (datacenter-friendly)
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 500))}&langpair=${sl}|${tl}`;
    const mmRes = await fetch(mmUrl, {
      headers: { "User-Agent": "Lummeo/1.0 (https://wortschatz-uz.vercel.app)" },
      signal: AbortSignal.timeout(6000),
    });
    if (mmRes.ok) {
      const mmData = (await mmRes.json()) as {
        responseData?: { translatedText?: string };
      };
      const translated = mmData.responseData?.translatedText?.trim();
      if (translated && translated.toLowerCase() !== text.trim().toLowerCase()) {
        return translated;
      }
    }
  } catch {
    // try secondary fallback below
  }

  // 2. Secondary free fallback: Google Translate gtx endpoint
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const joined = (data[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("")
      .trim();
    return joined || null;
  } catch {
    return null;
  }
}

async function buildOfflineFallback(
  text: string,
  direction: "uz-de" | "de-uz",
  style: string,
) {
  const styleTip =
    style === "formal_sie"
      ? "Rasmiy nemis tilida 'Sie' (bosh harfda) va muloyim iboralar ishlatiladi."
      : style === "informal_du"
        ? "Norasmiy uslubda 'du' va qisqa kundalik iboralar mos keladi."
        : style === "exam_goethe"
          ? "Goethe/telc imtihonida aniq bog‘lovchilar (weil, obwohl, deshalb) va to‘liq gap tuzilmasi baholanadi."
          : "Nemis gapida fe’l (Verb) odatda 2-o‘rinda turadi (V2 qoidasi).";

  const liveTranslation = await translateViaPublicFallback(text, direction);

  return {
    translation:
      liveTranslation ??
      (direction === "uz-de"
        ? `[DE · ${STYLE_LABELS[style]}] ${text}`
        : `[UZ · ${STYLE_LABELS[style]}] ${text}`),
    noteUz: styleTip,
    alternatives: [],
    grammarBreakdownUz: [
      {
        part: text.split(/\s+/).slice(0, 3).join(" "),
        roleUz: "Gap bo‘lagi / So‘z tartibi",
        explanationUz:
          "Nemis darak gaplarida tuslangan fe’l doimo 2-o‘rinda keladi; ega (Nominativ) odatda 1-o‘rinda turadi.",
      },
      {
        part: "Kelishiklar (N/A/D/G)",
        roleUz: "Grammatik eslatma",
        explanationUz:
          "To‘g‘ridan-to‘g‘ri to‘ldiruvchi Akkusativ (den/die/das), kimga/qayerda ma’nosi esa Dativ (dem/der/dem) da bo‘ladi.",
      },
    ],
    source: liveTranslation ? ("translate" as const) : ("preview" as const),
  };
}

export async function POST(request: NextRequest) {
  if (!hasAllowedBrowserOrigin(request, { allowMissingOrigin: true })) {
    return NextResponse.json({ error: "Ruxsat etilmagan manba." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri so‘rov formati." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Tarjima uchun matn kiriting (max 1500 belgi)." },
      { status: 400 },
    );
  }

  const { text, direction, style } = parsed.data;
  const userKey = extractClientIp(request);

  try {
    const result = await callLlmJson({
      schema: aiTranslateOutputSchema,
      userKey: `translate:${userKey}`,
      temperature: 0.2,
      systemPrompt:
        'You are Lummeo AI Translator between Uzbek (Latin) and German. Return STRICT JSON: { "translation": string, "noteUz": string, "alternatives": string[], "grammarBreakdownUz": [{ "part": string, "roleUz": string, "explanationUz": string }] }. In grammarBreakdownUz explain German cases (Nominativ/Akkusativ/Dativ/Genitiv), word order (V2/Nebensatz), and verb forms clearly in Uzbek Latin.',
      userPrompt: `Direction: ${direction}\nStyle: ${STYLE_LABELS[style]}\nText:\n${text}`,
    });

    return NextResponse.json({
      ...result.data,
      cached: result.cached,
      source: "ai",
    });
  } catch (err) {
    if (err instanceof LlmRateLimitError) {
      return NextResponse.json({ error: err.message }, { status: 429 });
    }
    if (err instanceof LlmUnavailableError) {
      return NextResponse.json(await buildOfflineFallback(text, direction, style));
    }
    if (err instanceof LlmValidationError) {
      return NextResponse.json(
        { error: "AI javobini tahlil qilib bo‘lmadi. Qayta urinib ko‘ring." },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: "Tarjimada kutilmagan xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
