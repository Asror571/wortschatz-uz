import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  findEnrichmentForLemma,
  type WordEnrichment,
} from "@/lib/search/german-search";
import {
  checkSlidingRateLimit,
  extractClientIp,
  hasAllowedBrowserOrigin,
} from "@/lib/security/request";

const querySchema = z.object({
  q: z.string().min(1).max(120),
  direction: z.enum(["both", "de", "uz"]).default("both"),
});

const aiLookupCache = new Map<string, WordEnrichment>();
const MAX_LOOKUP_CACHE = 300;

function guessArticleRuleUz(word: string): {
  article?: "der" | "die" | "das";
  noteUz: string;
} {
  const lower = word.trim().toLowerCase();
  if (/(ung|heit|keit|schaft|tion|tät|ik)$/.test(lower)) {
    return {
      article: "die",
      noteUz: `"-${lower.slice(-3)}" qo‘shimchasi bilan tugagan nemis otlari odatda DIE artikliga ega.`,
    };
  }
  if (/(chen|lein|ment|um)$/.test(lower)) {
    return {
      article: "das",
      noteUz:
        "Kichraytirish (-chen/-lein) yoki -ment/-um qo‘shimchali otlar odatda DAS artikliga ega.",
    };
  }
  if (/(ling|ismus|or|ig)$/.test(lower)) {
    return {
      article: "der",
      noteUz: "Bu qo‘shimchali otlar odatda DER artikliga ega.",
    };
  }
  return {
    noteUz:
      "Aniq artikl va kontekstni misol gaplar bilan birga yodlash tavsiya etiladi.",
  };
}

export async function POST(request: NextRequest) {
  if (!hasAllowedBrowserOrigin(request, { allowMissingOrigin: true })) {
    return NextResponse.json({ error: "Ruxsat etilmagan manba" }, { status: 403 });
  }
  const ip = extractClientIp(request);
  try {
    const body = await request.json();
    const parsed = querySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "So‘z kiriting" }, { status: 400 });
    }

    const q = parsed.data.q.trim();
    const localHit = findEnrichmentForLemma(q);
    if (localHit) {
      return NextResponse.json({ entry: localHit, source: "curated" });
    }

    const cacheKey = `${parsed.data.direction}:${q.toLowerCase()}`;
    const cachedAi = aiLookupCache.get(cacheKey);
    if (cachedAi) {
      return NextResponse.json({ entry: cachedAi, source: "ai_cache" });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    const allowAi =
      Boolean(apiKey) &&
      checkSlidingRateLimit(`lookup-ai:${ip}`, 20, 60_000).allowed;
    if (allowAi && apiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model:
              process.env.LUMMEO_LLM_MODEL ??
              process.env.LUMMEO_GRADING_MODEL ??
              "gpt-4o-mini",
            temperature: 0.2,
            max_tokens: 700,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You are a German-Uzbek dictionary (like Wisdom Dictionary, for German). Return STRICT JSON with fields: lemma (German), article ('der'|'die'|'das' optional), pos ('Ot (Nomen)'|'Fe’l (Verb)'|'Sifat (Adjektiv)'|'Ibora (Ausdruck)'), cefr ('A1'|'A2'|'B1'|'B2'|'C1'), uzbek (concise Uzbek Latin meanings), ipa, plural (optional), examples ([{de, uz}] x2), collocations ([{de, uz}] x3), synonyms ([string] x3), antonyms ([string]).",
              },
              {
                role: "user",
                content: `Explain this German or Uzbek query for a German-Uzbek dictionary: "${q}" (direction: ${parsed.data.direction})`,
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
            const aiEntry = JSON.parse(raw) as WordEnrichment;
            if (aiEntry?.lemma && aiEntry?.uzbek) {
              const enriched: WordEnrichment = { ...aiEntry, status: "draft" };
              if (aiLookupCache.size >= MAX_LOOKUP_CACHE) {
                const oldest = aiLookupCache.keys().next().value;
                if (oldest) aiLookupCache.delete(oldest);
              }
              aiLookupCache.set(cacheKey, enriched);
              return NextResponse.json({
                entry: enriched,
                source: "ai",
              });
            }
          }
        }
      } catch {
        // fallback below
      }
    }

    const guess = guessArticleRuleUz(q);
    const fallback: WordEnrichment = {
      lemma: q,
      article: guess.article,
      pos: guess.article ? "Ot (Nomen)" : "Ibora (Ausdruck)",
      cefr: "A2",
      status: "draft",
      uzbek: `"${q}" — kengaytirilgan bazada topilmadi. Talaffuzini tinglab ko‘rishingiz yoki FSRS takrorlashga qo‘shishingiz mumkin.`,
      examples: [
        {
          de: `Wie benutzt man "${q}" in einem Satz?`,
          uz: `"${q}" so‘zi gapda qanday ishlatiladi?`,
        },
      ],
      collocations: [],
      synonyms: [],
      antonyms: [],
      differenceUz: {
        pair: "Grammatik eslatma",
        explanationUz: guess.noteUz,
      },
    };
    return NextResponse.json({ entry: fallback, source: "fallback" });
  } catch {
    return NextResponse.json(
      { error: "Qidiruvda xatolik yuz berdi" },
      { status: 500 },
    );
  }
}
