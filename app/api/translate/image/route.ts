import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  callLlmJson,
  LlmRateLimitError,
  LlmUnavailableError,
  LlmValidationError,
} from "@/packages/api-client";
import {
  checkSlidingRateLimit,
  extractClientIp,
  hasAllowedBrowserOrigin,
} from "@/lib/security/request";

const ALLOWED_IMAGE_DATA_URL_RE =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const imageRequestSchema = z.object({
  imageDataUrl: z
    .string()
    .min(20)
    .max(6_000_000)
    .refine(
      (v) => ALLOWED_IMAGE_DATA_URL_RE.test(v),
      "Faqat JPG, PNG yoki WebP rasm formatiga ruxsat beriladi.",
    ),
});

const imageOcrOutputSchema = z.object({
  extractedTextDe: z.string().default(""),
  fullTranslationUz: z.string().default(""),
  words: z
    .array(
      z.object({
        lemma: z.string().min(1),
        article: z.enum(["der", "die", "das"]).nullable().optional(),
        translationUz: z.string().min(1),
        pos: z.string().default("Ot (Nomen)"),
        box: z
          .object({
            x: z.number().min(0).max(100),
            y: z.number().min(0).max(100),
            w: z.number().min(1).max(100),
            h: z.number().min(1).max(100),
          })
          .optional(),
      }),
    )
    .default([]),
});

export async function POST(request: NextRequest) {
  if (!hasAllowedBrowserOrigin(request, { allowMissingOrigin: true })) {
    return NextResponse.json({ error: "Ruxsat etilmagan manba." }, { status: 403 });
  }
  const userKey = extractClientIp(request);
  if (!checkSlidingRateLimit(`ocr-ip:${userKey}`, 10, 60_000).allowed) {
    return NextResponse.json(
      { error: "Juda ko‘p rasm yuborildi. Birozdan so‘ng qayta urinib ko‘ring." },
      { status: 429 },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri so‘rov formati." }, { status: 400 });
  }

  const parsed = imageRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Iltimos, PNG/JPG/WebP rasm yuklang." },
      { status: 400 },
    );
  }

  try {
    const result = await callLlmJson({
      schema: imageOcrOutputSchema,
      userKey: `ocr:${userKey}`,
      imageDataUrl: parsed.data.imageDataUrl,
      timeoutMs: 20_000,
      systemPrompt:
        'You are a German OCR & dictionary extractor for Uzbek learners. Read German text from the image and return STRICT JSON: { "extractedTextDe": string, "fullTranslationUz": string, "words": [{ "lemma": string, "article": "der"|"die"|"das"|null, "translationUz": string, "pos": string, "box": { "x": 0-100, "y": 0-100, "w": 1-100, "h": 1-100 } }] }. Return up to 12 most useful German words with approximate percentage bounding boxes on the image.',
      userPrompt:
        "Extract German text and key German vocabulary words with Uzbek (Latin) translations and approximate bounding boxes.",
    });

    return NextResponse.json({
      ...result.data,
      source: "ai",
    });
  } catch (err) {
    if (err instanceof LlmRateLimitError) {
      return NextResponse.json({ error: err.message }, { status: 429 });
    }
    if (err instanceof LlmUnavailableError) {
      // Helpful interactive preview when Vision API key is not configured locally
      return NextResponse.json({
        extractedTextDe: "Hallo! Willkommen am Bahnhof. Der Apfel und das Buch.",
        fullTranslationUz:
          "Salom! Vokzalga xush kelibsiz. Olma va kitob. (Haqiqiy OCR uchun serverda Vision API kaliti ulanadi.)",
        words: [
          {
            lemma: "Hallo",
            article: null,
            translationUz: "salom",
            pos: "Ibora (Ausdruck)",
            box: { x: 10, y: 18, w: 22, h: 12 },
          },
          {
            lemma: "Bahnhof",
            article: "der",
            translationUz: "vokzal",
            pos: "Ot (Nomen)",
            box: { x: 40, y: 20, w: 30, h: 12 },
          },
          {
            lemma: "Apfel",
            article: "der",
            translationUz: "olma",
            pos: "Ot (Nomen)",
            box: { x: 16, y: 54, w: 24, h: 12 },
          },
          {
            lemma: "Buch",
            article: "das",
            translationUz: "kitob",
            pos: "Ot (Nomen)",
            box: { x: 52, y: 54, w: 24, h: 12 },
          },
        ],
        source: "preview",
      });
    }
    if (err instanceof LlmValidationError) {
      return NextResponse.json(
        { error: "Rasmdagi matnni tahlil qilib bo‘lmadi. Boshqa rasm sinab ko‘ring." },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: "Rasmni tahlil qilishda xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
