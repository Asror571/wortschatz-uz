import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  text: z.string().min(1).max(1500),
  direction: z.enum(["uz-de", "de-uz"]).default("uz-de"),
  style: z
    .enum(["natural", "formal_sie", "informal_du", "exam_goethe"])
    .default("natural"),
});

const STYLE_LABELS: Record<string, string> = {
  natural: "Tabiiy kundalik uslub (Natural)",
  formal_sie: "Rasmiy murojaat (Sie — ish/idoralar uchun)",
  informal_du: "Do‘stona norasmiy uslub (du)",
  exam_goethe: "Goethe / telc yozma imtihon uslubi",
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Tarjima uchun matn kiriting (max 1500 belgi)." },
        { status: 400 },
      );
    }

    const { text, direction, style } = parsed.data;
    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: process.env.LUMMEO_GRADING_MODEL ?? "gpt-4o-mini",
            temperature: 0.25,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  'You are Lummeo AI Translator between Uzbek (Latin) and German. Return STRICT JSON: { "translation": "...", "noteUz": "1-2 short sentences in Uzbek explaining grammar/register choice", "alternatives": ["...", "..."] }.',
              },
              {
                role: "user",
                content: `Direction: ${direction}\nStyle: ${STYLE_LABELS[style]}\nText:\n${text}`,
              },
            ],
          }),
          signal: AbortSignal.timeout(15000),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const raw = data.choices?.[0]?.message?.content;
          if (raw) {
            const parsedJson = JSON.parse(raw) as {
              translation?: string;
              noteUz?: string;
              alternatives?: string[];
            };
            if (parsedJson.translation) {
              return NextResponse.json({
                translation: parsedJson.translation,
                noteUz: parsedJson.noteUz ?? "",
                alternatives: parsedJson.alternatives ?? [],
                source: "ai",
              });
            }
          }
        }
      } catch {
        // graceful fallback below
      }
    }

    // Helpful offline/preview fallback when OPENAI_API_KEY is not configured
    const styleTip =
      style === "formal_sie"
        ? "Rasmiy nemis tilida 'Sie' (bosh harfda) va muloyim 'Könnten Sie bitte...' iboralari ishlatiladi."
        : style === "informal_du"
          ? "Norasmiy uslubda 'du' va qisqa kundalik iboralar (Hallo, kannst du...) mos keladi."
          : style === "exam_goethe"
            ? "Goethe/telc imtihonida aniq bog‘lovchilar (weil, obwohl, deshalb) va to‘liq gap tuzilmasi baholanadi."
            : "Tabiiy kundalik nemis nutqida qisqa, ravon jumlalar ishlatiladi.";

    return NextResponse.json({
      translation:
        direction === "uz-de"
          ? `[${STYLE_LABELS[style]}] ${text}`
          : `[O‘zbekcha · ${STYLE_LABELS[style]}] ${text}`,
      noteUz: `${styleTip} (To‘liq neyron tarjima uchun serverda OPENAI_API_KEY ulanadi.)`,
      alternatives: [],
      source: "preview",
    });
  } catch {
    return NextResponse.json(
      { error: "Tarjimada xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
