import { z } from "zod";
import { dayKeyInTimezone } from "@/packages/gamification";
import type { EssayTopic } from "./topics";

export const essayCorrectionSchema = z.object({
  start: z.number().int().min(0),
  end: z.number().int().min(1),
  original: z.string().min(1),
  suggestion: z.string().min(1),
  type: z.enum(["error", "style"]),
  category: z.string().min(1).optional(),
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
      category:
        corr.category?.trim() ||
        (corr.type === "error" ? "Grammatika" : "Uslub"),
      start,
      end,
    });
  }

  return valid.sort((a, b) => a.start - b.start);
}

/**
 * Checks non-consuming remaining essay quota.
 */
export function peekDailyEssayQuota(
  userKey: string,
  maxPerDay = Number(process.env.ESSAY_DAILY_LIMIT ?? 25),
  now = new Date(),
  timeZone = "Asia/Tashkent",
): { allowed: boolean; used: number; limit: number; remaining: number } {
  const today = dayKeyInTimezone(now, timeZone);
  const current = dailyEssayUsage.get(userKey);
  const usedToday = current && current.day === today ? current.count : 0;
  return {
    allowed: usedToday < maxPerDay,
    used: usedToday,
    limit: maxPerDay,
    remaining: Math.max(0, maxPerDay - usedToday),
  };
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
const FRONTED_ADVERBIALS =
  "(?:Jeden\\s+Morgen|Jeden\\s+Abend|Jeden\\s+Tag|Am\\s+Morgen|Am\\s+Abend|Am\\s+Wochenende|Am\\s+Montag|Am\\s+Dienstag|Am\\s+Mittwoch|Am\\s+Donnerstag|Am\\s+Freitag|Am\\s+Samstag|Am\\s+Sonntag|Heute|Morgen|Gestern|Danach|Dann|Deshalb|Trotzdem|Manchmal|Oft|Jetzt)";

/**
 * Detects deterministic German grammar errors (V2 inversion, Nebensatz verb-final,
 * common verb conjugation, capitalization, and orthography) with exact spans.
 */
export function detectDeterministicGrammarCorrections(
  text: string,
): EssayCorrection[] {
  const rawCorrections: EssayCorrection[] = [];

  // 1. V2 Word Order rule: fronted adverbial + pronoun + finite verb -> adverbial + verb + pronoun
  const v2Regex = new RegExp(
    `(${FRONTED_ADVERBIALS})\\s+(ich|du|er|sie|es|wir|ihr|Sie)\\s+([a-zäöüß]{2,})(?=\\s|[,.!?]|$)`,
    "g",
  );
  let v2Match: RegExpExecArray | null;
  while ((v2Match = v2Regex.exec(text)) !== null) {
    const before = text.slice(Math.max(0, v2Match.index - 16), v2Match.index);
    // Do not fire inside subordinate clauses ("..., weil heute ich ..." handled separately)
    if (/(?:weil|dass|obwohl|wenn|als|ob),?\s*$/i.test(before)) continue;
    const [, adv, pronoun, verb] = v2Match;
    const matched = v2Match[0];
    rawCorrections.push({
      start: v2Match.index,
      end: v2Match.index + matched.length,
      original: matched,
      suggestion: `${adv} ${verb} ${pronoun}`,
      type: "error",
      category: "V2 so‘z tartibi",
      explanation_uz: `Darak gapda '${adv}' birinchi o‘ringa chiqsa, tuslangan fe’l ('${verb}') 2-o‘rinda qoladi, ega ('${pronoun}') esa fe’ldan keyinga o‘tadi: '${adv} ${verb} ${pronoun}'.`,
    });
  }

  // 2. Subordinate clause (Nebensatz) verb-final rule: weil/dass/obwohl/wenn + subject + misplaced finite verb + mid + infinitive/participle
  const nebensatzRegex =
    /\b(weil|dass|obwohl|wenn)\s+(ich|du|er|sie|es|wir|ihr|Sie)\s+(möchte|kann|muss|will|darf|soll|möchtest|kannst|musst|willst|habe|hat|bin|ist|sind|lerne|wohne|arbeite|gehe|komme|brauche)\s+([^,.!?]+?)\s+([a-zäöüß]+(?:en|n|t))\b(?=[,.!?]|$)/gi;
  let nebMatch: RegExpExecArray | null;
  while ((nebMatch = nebensatzRegex.exec(text)) !== null) {
    const [, conj, subj, finiteVerb, mid, endVerb] = nebMatch;
    const matched = nebMatch[0];
    rawCorrections.push({
      start: nebMatch.index,
      end: nebMatch.index + matched.length,
      original: matched,
      suggestion: `${conj} ${subj} ${mid} ${endVerb} ${finiteVerb}`,
      type: "error",
      category: "Ergash gap (fe’l o‘rni)",
      explanation_uz: `'${conj}' bog‘lovchisi ergash gap boshlaydi — tuslangan fe’l ('${finiteVerb}') gapning eng oxiriga o‘tadi: '${conj} ${subj} ${mid} ${endVerb} ${finiteVerb}'.`,
    });
  }

  // 3. Conjugation, orthography, noun capitalization & style rules
  const rules: Array<{
    regex: RegExp;
    suggestion: string;
    type: "error" | "style";
    category: string;
    explanation_uz: string;
  }> = [
    {
      regex: /\bich\s+bin\s+heisse\b/gi,
      suggestion: "ich heiße",
      type: "error",
      category: "Fe’l birikmasi",
      explanation_uz: "Ism aytishda 'ich bin heiße' emas, 'ich heiße' ishlatiladi.",
    },
    {
      regex: /\bheisse\b/g,
      suggestion: "heiße",
      type: "error",
      category: "Imlo",
      explanation_uz: "Nemis tilida 'heißen' fe’li 'ß' harfi bilan yoziladi.",
    },
    {
      regex: /\bStrasse\b/g,
      suggestion: "Straße",
      type: "style",
      category: "Imlo",
      explanation_uz: "Germaniyada 'Straße' so‘zi 'ß' bilan yoziladi.",
    },
    {
      regex: /\bich\s+gehen\b/gi,
      suggestion: "ich gehe",
      type: "error",
      category: "Fe’l tuslanishi",
      explanation_uz: "'ich' bilan fe’l '-e' qo‘shimchasini oladi: ich gehe.",
    },
    {
      regex: /\bich\s+lernen\b/gi,
      suggestion: "ich lerne",
      type: "error",
      category: "Fe’l tuslanishi",
      explanation_uz: "'ich' bilan fe’l '-e' qo‘shimchasini oladi: ich lerne.",
    },
    {
      regex: /\bich\s+wohnen\b/gi,
      suggestion: "ich wohne",
      type: "error",
      category: "Fe’l tuslanishi",
      explanation_uz: "'ich' bilan to‘g‘ri tuslanish: ich wohne.",
    },
    {
      regex: /\bdeutsch\b/g,
      suggestion: "Deutsch",
      type: "error",
      category: "Ot bosh harfi",
      explanation_uz: "Til nomi ot sifatida bosh harf bilan yoziladi: Deutsch.",
    },
    {
      regex: /\bfamilie\b/g,
      suggestion: "Familie",
      type: "error",
      category: "Ot bosh harfi",
      explanation_uz: "Nemis tilida barcha otlar bosh harf bilan yoziladi: Familie.",
    },
    {
      regex: /\bhaus\b/g,
      suggestion: "Haus",
      type: "error",
      category: "Ot bosh harfi",
      explanation_uz: "Otlar doimo bosh harf bilan yoziladi: Haus.",
    },
    {
      regex: /\bbuch\b/g,
      suggestion: "Buch",
      type: "error",
      category: "Ot bosh harfi",
      explanation_uz: "Otlar doimo bosh harf bilan yoziladi: Buch.",
    },
    {
      regex: /\bsehr\s+gut\s+sehr\b/gi,
      suggestion: "sehr gut",
      type: "style",
      category: "Uslub",
      explanation_uz: "Takroriy 'sehr' so‘zini qisqartirish gapni tabiiyroq qiladi.",
    },
  ];

  for (const rule of rules) {
    let m: RegExpExecArray | null;
    while ((m = rule.regex.exec(text)) !== null) {
      const matched = m[0];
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
        category: rule.category,
        explanation_uz: rule.explanation_uz,
      });
    }
  }

  return sanitizeCorrections(text, rawCorrections);
}

function applyCorrectionsToText(
  text: string,
  corrections: EssayCorrection[],
): string {
  let out = text;
  for (let i = corrections.length - 1; i >= 0; i--) {
    const c = corrections[i];
    out = out.slice(0, c.start) + c.suggestion + out.slice(c.end);
  }
  return out;
}

/**
 * Normalizes and cross-verifies an AI essay check result against deterministic
 * German grammar rules, ensuring corrections, corrected_text, and rubric stay aligned.
 */
export function normalizeAndVerifyEssayResult(
  submittedText: string,
  topic: EssayTopic,
  raw: EssayCheckOutput,
): EssayCheckOutput {
  const aiCorrections = sanitizeCorrections(submittedText, raw.corrections);
  const detCorrections = detectDeterministicGrammarCorrections(submittedText);
  // Deterministic clause/orthography rules take precedence for overlapping spans so missed fixes are never skipped
  const mergedCorrections = sanitizeCorrections(submittedText, [
    ...detCorrections,
    ...aiCorrections,
  ]);

  const appliedCorrectionText = applyCorrectionsToText(
    submittedText,
    mergedCorrections,
  );

  // If no corrections were needed, preserve exact text if clean; otherwise ensure all corrections are applied
  const correctedText =
    mergedCorrections.length === 0
      ? raw.corrected_text || submittedText
      : appliedCorrectionText;

  const errorCount = mergedCorrections.filter((c) => c.type === "error").length;
  const styleCount = mergedCorrections.filter((c) => c.type === "style").length;
  const maxGrammar = Math.max(35, 96 - errorCount * 12 - styleCount * 4);
  const grammar = Math.min(raw.rubric.grammar, maxGrammar);
  const rubric = {
    task: raw.rubric.task,
    coherence:
      errorCount > 0 ? Math.min(raw.rubric.coherence, 90) : raw.rubric.coherence,
    vocabulary: raw.rubric.vocabulary,
    grammar,
  };

  const overallCap = Math.max(40, 96 - errorCount * 5 - styleCount * 2);
  const overallScore =
    errorCount > 0
      ? Math.min(
          raw.overall_score,
          overallCap,
          Math.round(
            (rubric.task + rubric.coherence + rubric.vocabulary + rubric.grammar) /
              4,
          ),
        )
      : raw.overall_score;

  return essayCheckOutputSchema.parse({
    ...raw,
    overall_score: overallScore,
    rubric,
    corrections: mergedCorrections,
    corrected_text: correctedText,
  });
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
  const corrections = detectDeterministicGrammarCorrections(text);
  const correctedText = applyCorrectionsToText(text, corrections);

  // Calibrate scoring strictly to the topic's CEFR level
  const lengthRatio = Math.min(1, wordCount / Math.max(1, topic.targetMinWords));
  const errorCount = corrections.filter((c) => c.type === "error").length;
  const styleCount = corrections.filter((c) => c.type === "style").length;
  const errorPenalty = errorCount * 12;
  const stylePenalty = styleCount * 4;

  const task = Math.max(45, Math.min(100, Math.round(58 + lengthRatio * 40)));
  const coherence = Math.max(50, Math.min(100, Math.round(64 + lengthRatio * 34 - Math.min(14, errorCount * 4))));
  const vocabulary = Math.max(50, Math.min(100, Math.round(62 + lengthRatio * 35 - stylePenalty)));
  const grammar = Math.max(35, Math.min(100, Math.round(98 - errorPenalty - stylePenalty)));
  const overallCap = Math.max(40, 98 - errorCount * 6 - styleCount * 2);
  const overall = Math.min(
    overallCap,
    Math.round((task + coherence + vocabulary + grammar) / 4),
  );

  const estimatedCefr: EssayCheckOutput["estimated_cefr"] =
    overall >= 70 ? topic.level : topic.level === "B2" ? "B1" : topic.level === "B1" ? "A2" : "A1";

  const newWords = topic.hintWords
    .filter((hw) => !text.toLowerCase().includes(hw.toLowerCase()))
    .slice(0, 4);

  const grammarTipsUz = [
    "Nemis tilida barcha otlar (Nomen) bosh harf bilan yoziladi.",
    "Darak gapda tuslangan fe’l doimo 2-o‘rinda turadi (V2 qoidasi); ergash gapda (‘weil’, ‘dass’) esa fe’l oxiriga o‘tadi.",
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
