import { z } from "zod";
import { dayKeyInTimezone } from "@/packages/gamification";
import type { EssayTopic } from "./topics";

export const essayCorrectionSchema = z.object({
  start: z.number().int().min(0),
  end: z.number().int().min(1),
  original: z.string().min(1),
  suggestion: z.string().min(1),
  type: z.enum(["error", "style"]),
  explanation_uz: z.string().min(1),
});

export const essayCheckOutputSchema = z.object({
  overall_score: z.number().int().min(0).max(100),
  estimated_cefr: z.enum(["A0", "A1", "A2", "B1", "B2"]),
  rubric: z.object({
    task: z.number().int().min(0).max(100),
    coherence: z.number().int().min(0).max(100),
    vocabulary: z.number().int().min(0).max(100),
    grammar: z.number().int().min(0).max(100),
  }),
  corrections: z.array(essayCorrectionSchema),
  corrected_text: z.string().min(1),
  new_words: z.array(z.string()).default([]),
  grammar_tips_uz: z.array(z.string()).default([]),
});

export type EssayCorrection = z.infer<typeof essayCorrectionSchema>;
export type EssayCheckOutput = z.infer<typeof essayCheckOutputSchema>;

const PROFANITY_RE =
  /\b(fuck|shit|bitch|asshole|scheiße|arschloch|hurensohn|fick|jalab|qo'toq|sikay)\b/i;

export function containsAbuseOrProfanity(text: string): boolean {
  return PROFANITY_RE.test(text);
}

/**
 * Prompt-injection guard: wraps learner essay strictly as untrusted data
 * and strips delimiter breakouts.
 */
export function wrapEssayAsUntrustedData(text: string): string {
  const safe = text.replace(/<\/?USER_ESSAY_DATA>/gi, "");
  return `<USER_ESSAY_DATA>\n${safe}\n</USER_ESSAY_DATA>`;
}

/**
 * Validates that every correction offset strictly matches `submittedText.slice(start, end) === original`.
 * Attempts exact-substring re-alignment if an LLM offset drifted slightly; drops any invalid/overlapping correction.
 */
export function sanitizeCorrections(
  submittedText: string,
  corrections: EssayCorrection[],
): EssayCorrection[] {
  const valid: EssayCorrection[] = [];
  const usedRanges: Array<[number, number]> = [];

  for (const corr of corrections) {
    let start = corr.start;
    let end = corr.end;

    const exactMatch =
      start >= 0 &&
      end > start &&
      end <= submittedText.length &&
      submittedText.slice(start, end) === corr.original;

    if (!exactMatch) {
      const idx = submittedText.indexOf(corr.original);
      if (idx === -1) continue; // drop hallucinated correction
      start = idx;
      end = idx + corr.original.length;
    }

    const overlaps = usedRanges.some(([s, e]) => start < e && end > s);
    if (overlaps) continue;

    usedRanges.push([start, end]);
    valid.push({
      ...corr,
      start,
      end,
    });
  }

  return valid.sort((a, b) => a.start - b.start);
}

/**
 * Per-user daily rate limit (default: 5 free checks/day/user in Asia/Tashkent).
 */
const dailyEssayUsage = new Map<string, { day: string; count: number }>();

export function resetDailyEssayLimits() {
  dailyEssayUsage.clear();
}

export function consumeDailyEssayQuota(
  userKey: string,
  maxPerDay = Number(process.env.ESSAY_DAILY_LIMIT ?? 25),
  now = new Date(),
  timeZone = "Asia/Tashkent",
): { allowed: boolean; used: number; limit: number; remaining: number } {
  const today = dayKeyInTimezone(now, timeZone);
  const current = dailyEssayUsage.get(userKey);
  const usedToday = current && current.day === today ? current.count : 0;

  if (usedToday >= maxPerDay) {
    return {
      allowed: false,
      used: usedToday,
      limit: maxPerDay,
      remaining: 0,
    };
  }

  const nextUsed = usedToday + 1;
  dailyEssayUsage.set(userKey, { day: today, count: nextUsed });
  return {
    allowed: true,
    used: nextUsed,
    limit: maxPerDay,
    remaining: Math.max(0, maxPerDay - nextUsed),
  };
}

/**
 * Level-calibrated German heuristic evaluator (guarantees exact offsets,
 * never invents non-German words, and evaluates A1 fairly by A1 standards).
 */
export function evaluateEssayHeuristic(
  text: string,
  topic: EssayTopic,
): EssayCheckOutput {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const rawCorrections: EssayCorrection[] = [];

  const rules: Array<{
    regex: RegExp;
    suggestion: string;
    type: "error" | "style";
    explanation_uz: string;
  }> = [
    {
      regex: /\bich\s+bin\s+heisse\b/gi,
      suggestion: "ich heiße",
      type: "error",
      explanation_uz: "Ism aytishda 'ich bin heiße' emas, 'ich heiße' ishlatiladi.",
    },
    {
      regex: /\bheisse\b/g,
      suggestion: "heiße",
      type: "error",
      explanation_uz: "Nemis tilida 'heißen' fe’li 'ß' harfi bilan yoziladi.",
    },
    {
      regex: /\bStrasse\b/g,
      suggestion: "Straße",
      type: "style",
      explanation_uz: "Germaniyada 'Straße' so‘zi 'ß' bilan yoziladi.",
    },
    {
      regex: /\bich\s+gehen\b/gi,
      suggestion: "ich gehe",
      type: "error",
      explanation_uz: "'ich' bilan fe’l '-e' qo‘shimchasini oladi: ich gehe.",
    },
    {
      regex: /\bich\s+lernen\b/gi,
      suggestion: "ich lerne",
      type: "error",
      explanation_uz: "'ich' bilan fe’l '-e' qo‘shimchasini oladi: ich lerne.",
    },
    {
      regex: /\bich\s+wohnen\b/gi,
      suggestion: "ich wohne",
      type: "error",
      explanation_uz: "'ich' bilan to‘g‘ri tuslanish: ich wohne.",
    },
    {
      regex: /\bdeutsch\b/g,
      suggestion: "Deutsch",
      type: "error",
      explanation_uz: "Til nomi ot sifatida bosh harf bilan yoziladi: Deutsch.",
    },
    {
      regex: /\bfamilie\b/g,
      suggestion: "Familie",
      type: "error",
      explanation_uz: "Nemis tilida barcha otlar bosh harf bilan yoziladi: Familie.",
    },
    {
      regex: /\bhaus\b/g,
      suggestion: "Haus",
      type: "error",
      explanation_uz: "Otlar doimo bosh harf bilan yoziladi: Haus.",
    },
    {
      regex: /\bbuch\b/g,
      suggestion: "Buch",
      type: "error",
      explanation_uz: "Otlar doimo bosh harf bilan yoziladi: Buch.",
    },
    {
      regex: /\bsehr\s+gut\s+sehr\b/gi,
      suggestion: "sehr gut",
      type: "style",
      explanation_uz: "Takroriy 'sehr' so‘zini qisqartirish gapni tabiiyroq qiladi.",
    },
  ];

  for (const rule of rules) {
    let m: RegExpExecArray | null;
    while ((m = rule.regex.exec(text)) !== null) {
      const matched = m[0];
      // Preserve leading uppercase if the original span started with a capital letter
      const firstOrig = matched.charAt(0);
      const isOrigUpper =
        firstOrig !== "" &&
        firstOrig === firstOrig.toUpperCase() &&
        firstOrig !== firstOrig.toLowerCase();
      const suggestion = isOrigUpper
        ? rule.suggestion.charAt(0).toUpperCase() + rule.suggestion.slice(1)
        : rule.suggestion;
      rawCorrections.push({
        start: m.index,
        end: m.index + matched.length,
        original: matched,
        suggestion,
        type: rule.type,
        explanation_uz: rule.explanation_uz,
      });
    }
  }

  const corrections = sanitizeCorrections(text, rawCorrections);

  // Build corrected_text by applying verified non-overlapping corrections from end to start
  let correctedText = text;
  for (let i = corrections.length - 1; i >= 0; i--) {
    const c = corrections[i];
    correctedText =
      correctedText.slice(0, c.start) +
      c.suggestion +
      correctedText.slice(c.end);
  }

  // Calibrate scoring strictly to the topic's CEFR level
  const lengthRatio = Math.min(1, wordCount / Math.max(1, topic.targetMinWords));
  const errorPenalty = corrections.filter((c) => c.type === "error").length * 7;
  const stylePenalty = corrections.filter((c) => c.type === "style").length * 3;

  const task = Math.max(45, Math.min(100, Math.round(55 + lengthRatio * 42)));
  const coherence = Math.max(50, Math.min(100, Math.round(62 + lengthRatio * 34)));
  const vocabulary = Math.max(50, Math.min(100, Math.round(60 + lengthRatio * 35 - stylePenalty)));
  const grammar = Math.max(40, Math.min(100, Math.round(92 - errorPenalty - stylePenalty)));
  const overall = Math.round((task + coherence + vocabulary + grammar) / 4);

  const estimatedCefr: EssayCheckOutput["estimated_cefr"] =
    overall >= 70 ? topic.level : topic.level === "B2" ? "B1" : topic.level === "B1" ? "A2" : "A1";

  const newWords = topic.hintWords
    .filter((hw) => !text.toLowerCase().includes(hw.toLowerCase()))
    .slice(0, 4);

  const grammarTipsUz = [
    "Nemis tilida barcha otlar (Nomen) bosh harf bilan yoziladi.",
    "Darak gapda tuslangan fe’l doimo 2-o‘rinda turadi (V2 qoidasi).",
    ...(wordCount < topic.targetMinWords
      ? [`${topic.level} darajasi uchun kamida ${topic.targetMinWords} ta so‘z yozish tavsiya etiladi.`]
      : ["So‘z hajmi daraja talabiga mos — ajoyib!"]),
  ];

  return essayCheckOutputSchema.parse({
    overall_score: overall,
    estimated_cefr: estimatedCefr,
    rubric: { task, coherence, vocabulary, grammar },
    corrections,
    corrected_text: correctedText,
    new_words: newWords,
    grammar_tips_uz: grammarTipsUz,
  });
}
