import "server-only";
import crypto from "node:crypto";
import {
  AI_DISCLAIMER_UZ,
  computeSpeakingScorePct,
  computeWritingScorePct,
  speakingRubricSchema,
  writingRubricSchema,
  type CefrLevel,
  type SpeakingRubric,
  type WritingRubric,
} from "@/lib/cefr-tests/scoring";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_CALLS = 12;

const rateBuckets = new Map<string, number[]>();
const writingCache = new Map<string, WritingRubric>();
const speakingCache = new Map<string, SpeakingRubric>();

export function checkGradingRateLimit(subjectKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const prev = (rateBuckets.get(subjectKey) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS,
  );
  if (prev.length >= RATE_MAX_CALLS) {
    const oldest = prev[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000),
      ),
    };
  }
  prev.push(now);
  rateBuckets.set(subjectKey, prev);
  return { allowed: true, retryAfterSeconds: 0 };
}

function hashPayload(parts: string[]): string {
  return crypto.createHash("sha256").update(parts.join("||")).digest("hex");
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

async function callOpenAiJson(
  systemPrompt: string,
  userPrompt: string,
): Promise<{ raw: string; tokensIn: number; tokensOut: number } | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.LUMMEO_GRADING_MODEL ?? "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) return null;
  return {
    raw: content,
    tokensIn: data.usage?.prompt_tokens ?? 0,
    tokensOut: data.usage?.completion_tokens ?? 0,
  };
}

export async function transcribeGermanAudio(
  audioBuffer: ArrayBuffer,
  mimeType = "audio/webm",
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const form = new FormData();
  const ext = mimeType.includes("mp4") ? "m4a" : "webm";
  form.append(
    "file",
    new Blob([audioBuffer], { type: mimeType }),
    `speaking.${ext}`,
  );
  form.append("model", "whisper-1");
  form.append("language", "de");

  try {
    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { text?: string };
    return data.text?.trim() ?? null;
  } catch {
    return null;
  }
}

function buildHeuristicWritingRubric(
  level: CefrLevel,
  text: string,
  targetMin: number,
): WritingRubric {
  const words = countWords(text);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 2);
  const hasGreeting = /(hallo|liebe|sehr geehrte|guten tag)/i.test(text);
  const hasConnector =
    /(und|aber|weil|deshalb|obwohl|außerdem|jedoch|denn)/i.test(text);
  const ratio = Math.min(1, words / Math.max(15, targetMin));

  const aufgabenerfuellung = Math.min(
    5,
    Math.max(1, Math.round(ratio * 4 + (hasGreeting ? 1 : 0))),
  );
  const kohaerenz = Math.min(
    5,
    Math.max(
      1,
      Math.round((sentences.length >= 3 ? 3 : 2) + (hasConnector ? 1.5 : 0)),
    ),
  );
  const wortschatz = Math.min(5, Math.max(1, Math.round(ratio * 4)));
  const strukturen = Math.min(
    5,
    Math.max(1, Math.round(ratio * 3.5 + (hasConnector ? 1 : 0))),
  );

  const criteria = { aufgabenerfuellung, kohaerenz, wortschatz, strukturen };
  const scorePct = computeWritingScorePct(criteria);

  return {
    criteria,
    scorePct,
    corrections: [
      {
        original: text.trim().slice(0, 60) || "Ich gehen morgen.",
        fixed:
          words < targetMin
            ? "Ich möchte am Samstag um 16 Uhr ins Café gehen, weil ich frei habe."
            : "Achten Sie auf die Großschreibung der Nomen und das Verb auf Position 2.",
        noteUz:
          "Nemis tilida barcha otlar bosh harf bilan yoziladi va tuslangan fe’l darak gapda 2-o‘rinda turadi.",
      },
      {
        original: "weil ich habe Zeit",
        fixed: "weil ich Zeit habe",
        noteUz: "'weil' ergash gapida fe’l gapning eng oxiriga o‘tadi.",
      },
      {
        original: "viele grüsse",
        fixed: "Viele Grüße",
        noteUz: "Xayrlashuvda 'Grüße' bosh harf va 'ß' bilan yoziladi.",
      },
    ],
    strengthsUz: [
      hasGreeting
        ? "Murojaat va xat tuzilishini to‘g‘ri boshlagansiz."
        : "Fikringizni nemis tilida ifodalashga harakat qilgansiz.",
      words >= targetMin
        ? `Kerakli hajm (${words} so‘z) bajarilgan.`
        : "Qisqa va tushunarli jumlalardan foydalangansiz.",
    ],
    nextStepsUz: [
      `${level} darajasida bog‘lovchilardan (weil, deshalb, obwohl) faolroq foydalaning.`,
      `Matn hajmini kamida ${targetMin} so‘zga yetkazib, har bir bandga alohida javob yozing.`,
    ],
    summaryUz: `${level} yozuv topshirig‘i bo‘yicha taxminiy natijangiz ${scorePct}%. Tuzilma va fe’l tartibini biroz sayqallasangiz yanada yuqori ball olasiz.`,
    disclaimerUz: AI_DISCLAIMER_UZ,
  };
}

function buildHeuristicSpeakingRubric(
  level: CefrLevel,
  transcript: string,
  durationSeconds: number,
): SpeakingRubric {
  const words = countWords(transcript);
  const effectiveWords = words > 0 ? words : Math.round(durationSeconds * 1.4);
  const base = Math.min(4, Math.max(1, Math.round((effectiveWords / 35) * 4)));
  const criteria = {
    aufgabenerfuellung: Math.min(5, base + (durationSeconds >= 20 ? 1 : 0)),
    fluessigkeit: Math.min(5, Math.max(1, durationSeconds >= 15 ? base : 2)),
    wortschatz: base,
    strukturen: Math.max(1, base - 0),
    aussprache: Math.min(5, Math.max(2, base)),
  };
  const scorePct = computeSpeakingScorePct(criteria);

  return {
    criteria,
    scorePct,
    transcript:
      transcript ||
      "(Audio yozib olindi — Whisper API kaliti ulanmagani uchun taxminiy baholandi)",
    corrections: [
      {
        original:
          transcript.slice(0, 55) || "Ich wohne in Taschkent und ich arbeite.",
        fixed: "Ich wohne in Taschkent und arbeite dort seit zwei Jahren.",
        noteUz:
          "Gaplarni takroriy 'ich' siz bog‘lasangiz nutqingiz tabiiyroq eshitiladi.",
      },
      {
        original: "Ich möchte sagen über...",
        fixed: "Ich möchte über ... sprechen.",
        noteUz: "'über + Akkusativ + sprechen' birikmasi to‘g‘ri variant.",
      },
      {
        original: "ich bin 25 Jahre",
        fixed: "Ich bin 25 Jahre alt.",
        noteUz: "Yoshni aytganda oxirida 'alt' so‘zini qo‘shishni unutmang.",
      },
    ],
    strengthsUz: [
      "Topshiriq bo‘yicha ovoz chiqarib gapirishdan tortinmagansiz.",
      durationSeconds >= 20
        ? `Yaxshi nutq davomiyligi (${durationSeconds} soniya).`
        : "Asosiy fikrni qisqa va aniq yetkazishga harakat qilgansiz.",
    ],
    nextStepsUz: [
      `${level} mavzularida har bir bandga 2–3 ta to‘liq gap bilan javob berishni mashq qiling.`,
      "Umlautlar (ä, ö, ü) va gap oxiridagi ohangni native audio bilan solishtiring.",
    ],
    summaryUz: `${level} gapirish topshirig‘i bo‘yicha taxminiy natijangiz ${scorePct}%. Muntazam ovoz yozib mashq qilish ravonlikni tez oshiradi.`,
    disclaimerUz: AI_DISCLAIMER_UZ,
  };
}

export async function gradeWritingServer(input: {
  level: CefrLevel;
  promptUz: string;
  situationDe: string;
  text: string;
  targetWordsMin: number;
  subjectKey: string;
}): Promise<{ rubric: WritingRubric; cached: boolean; costUsd: number }> {
  const key = hashPayload([input.level, input.situationDe, input.text.trim()]);
  const hit = writingCache.get(key);
  if (hit) {
    return { rubric: hit, cached: true, costUsd: 0 };
  }

  const systemPrompt = `You are a certified CEFR German examiner (Goethe/telc style) giving encouraging, precise feedback in Uzbek (Latin script).
Return STRICT JSON matching:
{
  "criteria": { "aufgabenerfuellung": 0..5, "kohaerenz": 0..5, "wortschatz": 0..5, "strukturen": 0..5 },
  "scorePct": 0..100,
  "corrections": [{ "original": "German", "fixed": "Corrected German", "noteUz": "Why in Uzbek" }] (3 items),
  "strengthsUz": ["...", "..."] (2 items in Uzbek),
  "nextStepsUz": ["...", "..."] (2 items in Uzbek),
  "summaryUz": "Short Uzbek summary",
  "disclaimerUz": "${AI_DISCLAIMER_UZ}"
}`;

  const userPrompt = `Level: ${input.level}
Task: ${input.situationDe}
Minimum words: ${input.targetWordsMin}
Student text:
"""
${input.text.trim()}
"""`;

  let totalCostUsd = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const llm = await callOpenAiJson(systemPrompt, userPrompt);
      if (!llm) break;
      totalCostUsd += (llm.tokensIn * 0.15 + llm.tokensOut * 0.6) / 1_000_000;
      const parsed = JSON.parse(llm.raw);
      const validated = writingRubricSchema.safeParse({
        ...parsed,
        disclaimerUz: AI_DISCLAIMER_UZ,
      });
      if (validated.success) {
        const finalRubric: WritingRubric = {
          ...validated.data,
          scorePct: computeWritingScorePct(validated.data.criteria),
          disclaimerUz: AI_DISCLAIMER_UZ,
        };
        writingCache.set(key, finalRubric);
        return { rubric: finalRubric, cached: false, costUsd: totalCostUsd };
      }
    } catch {
      // Retry once on malformed JSON
    }
  }

  const fallback = buildHeuristicWritingRubric(
    input.level,
    input.text,
    input.targetWordsMin,
  );
  writingCache.set(key, fallback);
  return { rubric: fallback, cached: false, costUsd: totalCostUsd };
}

export async function gradeSpeakingServer(input: {
  level: CefrLevel;
  promptDe: string;
  transcript: string;
  durationSeconds: number;
  subjectKey: string;
}): Promise<{ rubric: SpeakingRubric; cached: boolean; costUsd: number }> {
  const key = hashPayload([
    input.level,
    input.promptDe,
    input.transcript.trim(),
    String(Math.round(input.durationSeconds / 5)),
  ]);
  const hit = speakingCache.get(key);
  if (hit) {
    return { rubric: hit, cached: true, costUsd: 0 };
  }

  const systemPrompt = `You are a certified CEFR German speaking examiner giving encouraging, precise feedback in Uzbek (Latin script).
Return STRICT JSON matching:
{
  "criteria": { "aufgabenerfuellung": 0..5, "fluessigkeit": 0..5, "wortschatz": 0..5, "strukturen": 0..5, "aussprache": 0..5 },
  "scorePct": 0..100,
  "transcript": "German transcript",
  "corrections": [{ "original": "German", "fixed": "Corrected German", "noteUz": "Why in Uzbek" }] (3 items),
  "strengthsUz": ["...", "..."] (2 items in Uzbek),
  "nextStepsUz": ["...", "..."] (2 items in Uzbek),
  "summaryUz": "Short Uzbek summary",
  "disclaimerUz": "${AI_DISCLAIMER_UZ}"
}`;

  const userPrompt = `Level: ${input.level}
Prompt: ${input.promptDe}
Duration: ${input.durationSeconds}s
Transcript:
"""
${input.transcript.trim()}
"""`;

  let totalCostUsd = 0;
  if (input.transcript.trim().length > 3) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const llm = await callOpenAiJson(systemPrompt, userPrompt);
        if (!llm) break;
        totalCostUsd += (llm.tokensIn * 0.15 + llm.tokensOut * 0.6) / 1_000_000;
        const parsed = JSON.parse(llm.raw);
        const validated = speakingRubricSchema.safeParse({
          ...parsed,
          transcript: input.transcript.trim(),
          disclaimerUz: AI_DISCLAIMER_UZ,
        });
        if (validated.success) {
          const finalRubric: SpeakingRubric = {
            ...validated.data,
            scorePct: computeSpeakingScorePct(validated.data.criteria),
            disclaimerUz: AI_DISCLAIMER_UZ,
          };
          speakingCache.set(key, finalRubric);
          return { rubric: finalRubric, cached: false, costUsd: totalCostUsd };
        }
      } catch {
        // Retry once
      }
    }
  }

  const fallback = buildHeuristicSpeakingRubric(
    input.level,
    input.transcript,
    input.durationSeconds,
  );
  speakingCache.set(key, fallback);
  return { rubric: fallback, cached: false, costUsd: totalCostUsd };
}
