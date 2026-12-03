import { z } from "zod";

export type CefrLevel = "A0" | "A1" | "A2" | "B1" | "B2" | "C1";
export type CefrSkill = "lesen" | "hoeren" | "schreiben" | "sprechen";

export const AI_DISCLAIMER_UZ = "Bu AI baholash, rasmiy imtihon natijasi emas.";

export const correctionItemSchema = z.object({
  original: z.string().min(1),
  fixed: z.string().min(1),
  noteUz: z.string().min(1),
});

export const writingRubricSchema = z.object({
  criteria: z.object({
    aufgabenerfuellung: z.number().min(0).max(5),
    kohaerenz: z.number().min(0).max(5),
    wortschatz: z.number().min(0).max(5),
    strukturen: z.number().min(0).max(5),
  }),
  scorePct: z.number().min(0).max(100),
  corrections: z.array(correctionItemSchema).min(1).max(5),
  strengthsUz: z.array(z.string().min(1)).min(1).max(3),
  nextStepsUz: z.array(z.string().min(1)).min(1).max(3),
  summaryUz: z.string().min(1),
  disclaimerUz: z.string().default(AI_DISCLAIMER_UZ),
});

export type WritingRubric = z.infer<typeof writingRubricSchema>;

export const speakingRubricSchema = z.object({
  criteria: z.object({
    aufgabenerfuellung: z.number().min(0).max(5),
    fluessigkeit: z.number().min(0).max(5),
    wortschatz: z.number().min(0).max(5),
    strukturen: z.number().min(0).max(5),
    aussprache: z.number().min(0).max(5),
  }),
  scorePct: z.number().min(0).max(100),
  transcript: z.string(),
  corrections: z.array(correctionItemSchema).min(1).max(5),
  strengthsUz: z.array(z.string().min(1)).min(1).max(3),
  nextStepsUz: z.array(z.string().min(1)).min(1).max(3),
  summaryUz: z.string().min(1),
  disclaimerUz: z.string().default(AI_DISCLAIMER_UZ),
});

export type SpeakingRubric = z.infer<typeof speakingRubricSchema>;

export function computeWritingScorePct(
  criteria: WritingRubric["criteria"],
): number {
  const sum =
    criteria.aufgabenerfuellung +
    criteria.kohaerenz +
    criteria.wortschatz +
    criteria.strukturen;
  return Math.round((sum / 20) * 100);
}

export function computeSpeakingScorePct(
  criteria: SpeakingRubric["criteria"],
): number {
  const sum =
    criteria.aufgabenerfuellung +
    criteria.fluessigkeit +
    criteria.wortschatz +
    criteria.strukturen +
    criteria.aussprache;
  return Math.round((sum / 25) * 100);
}

export function normalizeObjectiveAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[.,!?‘’'"]/g, "")
    .replace(/\s+/g, " ");
}

export function scoreObjectiveModule(
  answers: Array<{ userAnswer: string; correctAnswer: string }>,
  passThresholdPct = 60,
): {
  correct: number;
  total: number;
  scorePct: number;
  passed: boolean;
} {
  const total = answers.length;
  if (total === 0) {
    return { correct: 0, total: 0, scorePct: 0, passed: false };
  }
  let correct = 0;
  for (const a of answers) {
    if (
      normalizeObjectiveAnswer(a.userAnswer) ===
      normalizeObjectiveAnswer(a.correctAnswer)
    ) {
      correct += 1;
    }
  }
  const scorePct = Math.round((correct / total) * 100);
  return {
    correct,
    total,
    scorePct,
    passed: scorePct >= passThresholdPct,
  };
}

export function bandForScore(level: CefrLevel, scorePct: number): string {
  if (scorePct >= 85) return `${level}+ (A’lo)`;
  if (scorePct >= 60) return `${level} (O‘tdi)`;
  if (scorePct >= 40) return `${level} (Yaqin)`;
  return `${level} (Boshlang‘ich bosqich)`;
}

export interface OverallTestVerdict {
  overallPct: number;
  passed: boolean;
  headlineUz: string;
  weakestSkill: CefrSkill | null;
  recommendations: Array<{
    skill: CefrSkill;
    titleUz: string;
    href: string;
    reasonUz: string;
  }>;
}

const SKILL_LINKS: Record<
  CefrSkill,
  { titleUz: string; href: string; reasonUz: string }
> = {
  lesen: {
    titleUz: "So‘z boyligi va o‘qish mashqlari",
    href: "/study",
    reasonUz:
      "Matnni tezroq tushunish uchun kunlik so‘z va gap mashqlarini bajaring.",
  },
  hoeren: {
    titleUz: "Hören (A1–C2) tinglab tushunish",
    href: "/hoeren",
    reasonUz:
      "Dialoglarni qayta tinglash va kalit so‘zlarni ilg‘ashni mashq qiling.",
  },
  schreiben: {
    titleUz: "Gap tuzish va yozuv mashqlari",
    href: "/a0/unit-6-saetze/u6-l1-verb-pos2",
    reasonUz: "Fe’l tartibi (Position 2) va bog‘lovchilarni mustahkamlang.",
  },
  sprechen: {
    titleUz: "Talaffuz va gapirish mashqlari",
    href: "/speak",
    reasonUz:
      "Qisqa javoblarni ovoz chiqarib aytish va namunaga solishtirishni odat qiling.",
  },
};

export function evaluateOverallTest(
  level: CefrLevel,
  scores: Partial<Record<CefrSkill, number>>,
  passThresholdPct = 60,
): OverallTestVerdict {
  const entries = (Object.entries(scores) as Array<[CefrSkill, number]>).filter(
    ([, v]) => typeof v === "number",
  );

  if (entries.length === 0) {
    return {
      overallPct: 0,
      passed: false,
      headlineUz: "Hali tayyor emas, mana reja",
      weakestSkill: null,
      recommendations: [],
    };
  }

  const overallPct = Math.round(
    entries.reduce((sum, [, v]) => sum + v, 0) / entries.length,
  );
  const sorted = [...entries].sort((a, b) => a[1] - b[1]);
  const weakestSkill = sorted[0][0];
  const passed =
    overallPct >= passThresholdPct &&
    entries.every(([, v]) => v >= Math.max(50, passThresholdPct - 10));

  const recommendations = sorted
    .filter(([, v]) => v < 75)
    .slice(0, 3)
    .map(([skill]) => ({
      skill,
      ...SKILL_LINKS[skill],
    }));

  if (recommendations.length === 0 && weakestSkill) {
    recommendations.push({
      skill: weakestSkill,
      ...SKILL_LINKS[weakestSkill],
    });
  }

  return {
    overallPct,
    passed,
    headlineUz: passed
      ? `Tabriklaymiz! ${level} darajasiga tayyorsiz!`
      : "Hali tayyor emas, mana reja",
    weakestSkill,
    recommendations,
  };
}
