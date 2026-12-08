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

const voiceRequestSchema = z.object({
  transcript: z.string().trim().min(1).max(800),
  direction: z.enum(["de-uz", "uz-de"]).default("de-uz"),
});

const voiceOutputSchema = z.object({
  transcript: z.string().min(1),
  translation: z.string().min(1),
  germanTextForTts: z.string().min(1),
  noteUz: z.string().default(""),
});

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

  const parsed = voiceRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ovozli matn bo‘sh bo‘lishi mumkin emas." },
      { status: 400 },
    );
  }

  const { transcript, direction } = parsed.data;
  const userKey = extractClientIp(request);

  try {
    const result = await callLlmJson({
      schema: voiceOutputSchema,
      userKey: `voice:${userKey}`,
      systemPrompt:
        'You are Lummeo Voice Translator (German <-> Uzbek Latin). Return STRICT JSON: { "transcript": string, "translation": string, "germanTextForTts": string, "noteUz": string }.',
      userPrompt: `Direction: ${direction}\nSpoken text: ${transcript}`,
    });

    const ttsUrl = `/api/tts?text=${encodeURIComponent(result.data.germanTextForTts)}&speed=normal`;
    return NextResponse.json({
      ...result.data,
      ttsUrl,
      source: "ai",
    });
  } catch (err) {
    if (err instanceof LlmRateLimitError) {
      return NextResponse.json({ error: err.message }, { status: 429 });
    }
    if (err instanceof LlmUnavailableError) {
      const germanText = direction === "de-uz" ? transcript : "";
      return NextResponse.json({
        transcript,
        translation:
          direction === "de-uz"
            ? `[O‘zbekcha tarjima] ${transcript}`
            : `[Nemischa tarjima] ${transcript}`,
        germanTextForTts: germanText,
        noteUz: germanText
          ? "Talaffuzni tinglash uchun tugmani bosing."
          : "AI tarjima vaqtincha band — nemischa talaffuz hozircha mavjud emas.",
        ttsUrl: germanText
          ? `/api/tts?text=${encodeURIComponent(germanText)}&speed=normal`
          : null,
        source: "preview",
      });
    }
    if (err instanceof LlmValidationError) {
      return NextResponse.json(
        { error: "Ovozli tarjimani tahlil qilib bo‘lmadi." },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: "Ovozli tarjimada xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
