import type { CefrLevel } from "@/lib/cefr-tests/scoring";

export interface PlacementQuestion {
  id: string;
  level: Exclude<CefrLevel, "C1">;
  skill: "lesen" | "hoeren";
  promptUz: string;
  passageDe?: string;
  audioText?: string;
  options: string[];
  correctAnswer: string;
  explanationUz: string;
}

export interface PlacementAnswerRecord {
  questionId: string;
  level: Exclude<CefrLevel, "C1">;
  skill: "lesen" | "hoeren";
  correct: boolean;
  isUnknown: boolean;
}

export interface PlacementState {
  currentLevelIndex: number; // 0=A0, 1=A1, 2=A2, 3=B1, 4=B2
  consecutiveUnknowns: number;
  consecutiveWrongAtBase: number;
  history: PlacementAnswerRecord[];
  finished: boolean;
  earlyStoppedToA0: boolean;
}

export const PLACEMENT_LEVEL_ORDER: Array<Exclude<CefrLevel, "C1">> = [
  "A0",
  "A1",
  "A2",
  "B1",
  "B2",
];

export const PLACEMENT_MAX_QUESTIONS = 12;

export function createInitialPlacementState(): PlacementState {
  return {
    currentLevelIndex: 0, // Start gently at easy A0/A1 items
    consecutiveUnknowns: 0,
    consecutiveWrongAtBase: 0,
    history: [],
    finished: false,
    earlyStoppedToA0: false,
  };
}

/**
 * Pure adaptive transition:
 * - 3 consecutive "Bilmayman" taps -> kindly stop and place in A0.
 * - 3 consecutive misses at A0/A1 -> kindly stop and place in A0.
 * - Correct answer -> step up 1 difficulty band (up to B2).
 * - Wrong answer -> step down 1 band (down to A0).
 * - Stops after PLACEMENT_MAX_QUESTIONS.
 */
export function advancePlacement(
  state: PlacementState,
  record: PlacementAnswerRecord,
): PlacementState {
  if (state.finished) return state;

  const history = [...state.history, record];
  const consecutiveUnknowns = record.isUnknown
    ? state.consecutiveUnknowns + 1
    : 0;

  const isBaseBand = state.currentLevelIndex <= 1;
  const consecutiveWrongAtBase =
    !record.correct && isBaseBand ? state.consecutiveWrongAtBase + 1 : 0;

  // Early kind stop -> A0
  if (
    consecutiveUnknowns >= 3 ||
    (history.length <= 4 && consecutiveWrongAtBase >= 3)
  ) {
    return {
      currentLevelIndex: 0,
      consecutiveUnknowns,
      consecutiveWrongAtBase,
      history,
      finished: true,
      earlyStoppedToA0: true,
    };
  }

  let nextLevelIndex = state.currentLevelIndex;
  if (record.correct) {
    nextLevelIndex = Math.min(
      PLACEMENT_LEVEL_ORDER.length - 1,
      state.currentLevelIndex + 1,
    );
  } else {
    nextLevelIndex = Math.max(0, state.currentLevelIndex - 1);
  }

  const finished = history.length >= PLACEMENT_MAX_QUESTIONS;

  return {
    currentLevelIndex: nextLevelIndex,
    consecutiveUnknowns,
    consecutiveWrongAtBase,
    history,
    finished,
    earlyStoppedToA0: false,
  };
}

export interface PlacementResult {
  estimatedLevel: Exclude<CefrLevel, "C1">;
  headlineUz: string;
  messageUz: string;
  recommendedUnitSlug: string;
  recommendedHref: string;
  lesenPct: number;
  hoerenPct: number;
}

export function computePlacementResult(state: PlacementState): PlacementResult {
  const lesenItems = state.history.filter((h) => h.skill === "lesen");
  const hoerenItems = state.history.filter((h) => h.skill === "hoeren");
  const lesenPct =
    lesenItems.length > 0
      ? Math.round(
          (lesenItems.filter((h) => h.correct).length / lesenItems.length) *
            100,
        )
      : 0;
  const hoerenPct =
    hoerenItems.length > 0
      ? Math.round(
          (hoerenItems.filter((h) => h.correct).length / hoerenItems.length) *
            100,
        )
      : 0;

  if (state.earlyStoppedToA0 || state.history.length === 0) {
    return {
      estimatedLevel: "A0",
      headlineUz: "Siz noldan boshlashingiz mumkin, bu yaxshi!",
      messageUz:
        "A0 yo‘li aynan siz uchun: alifbo, talaffuz va birinchi 50 ta so‘zdan bosqichma-bosqich boshlaymiz.",
      recommendedUnitSlug: "unit-1-aussprache",
      recommendedHref: "/a0",
      lesenPct,
      hoerenPct,
    };
  }

  // Determine highest level with >= 50% accuracy (or fallback via weighted correct count)
  const levelStats = new Map<
    Exclude<CefrLevel, "C1">,
    { ok: number; total: number }
  >();
  for (const h of state.history) {
    const prev = levelStats.get(h.level) ?? { ok: 0, total: 0 };
    levelStats.set(h.level, {
      ok: prev.ok + (h.correct ? 1 : 0),
      total: prev.total + 1,
    });
  }

  let estimated: Exclude<CefrLevel, "C1"> = "A0";
  for (let idx = 0; idx < PLACEMENT_LEVEL_ORDER.length; idx++) {
    const lvl = PLACEMENT_LEVEL_ORDER[idx];
    const s = levelStats.get(lvl);
    if (!s || s.total === 0) continue;
    const passed =
      s.total >= 2
        ? s.ok / s.total >= 0.6
        : s.ok === 1 && idx <= state.currentLevelIndex;
    if (passed) {
      estimated = lvl;
    }
  }

  if (estimated === "A0") {
    return {
      estimatedLevel: "A0",
      headlineUz: "Siz noldan boshlashingiz mumkin, bu yaxshi!",
      messageUz:
        "Asosiy poydevorni mustahkamlash uchun A0 yo‘lidan boshlash eng samarali natija beradi.",
      recommendedUnitSlug: "unit-1-aussprache",
      recommendedHref: "/a0",
      lesenPct,
      hoerenPct,
    };
  }

  const routeMap: Record<
    Exclude<CefrLevel, "A0" | "C1">,
    { unit: string; href: string }
  > = {
    A1: { unit: "a1-lektion-1", href: "/study" },
    A2: { unit: "a2-alltag", href: "/roadmap?level=A2" },
    B1: { unit: "b1-beruf", href: "/roadmap?level=B1" },
    B2: { unit: "b2-diskussion", href: "/roadmap?level=B2" },
  };

  const target = routeMap[estimated];
  return {
    estimatedLevel: estimated,
    headlineUz: `Taxminiy darajangiz: ${estimated}`,
    messageUz: `${estimated} darajasidagi darslar va 4 ko‘nikmali to‘liq daraja testidan boshlashingiz mumkin.`,
    recommendedUnitSlug: target.unit,
    recommendedHref: target.href,
    lesenPct,
    hoerenPct,
  };
}

export function selectNextPlacementQuestion(
  pool: PlacementQuestion[],
  state: PlacementState,
): PlacementQuestion | null {
  const asked = new Set(state.history.map((h) => h.questionId));
  const targetLevel = PLACEMENT_LEVEL_ORDER[state.currentLevelIndex];
  const preferSkill: "lesen" | "hoeren" =
    state.history.length % 2 === 0 ? "lesen" : "hoeren";

  // 1. Exact level + preferred skill
  const exact = pool.find(
    (q) =>
      !asked.has(q.id) && q.level === targetLevel && q.skill === preferSkill,
  );
  if (exact) return exact;

  // 2. Exact level + any skill
  const sameLevel = pool.find(
    (q) => !asked.has(q.id) && q.level === targetLevel,
  );
  if (sameLevel) return sameLevel;

  // 3. Nearest available level
  const remaining = pool.filter((q) => !asked.has(q.id));
  if (remaining.length === 0) return null;
  remaining.sort(
    (a, b) =>
      Math.abs(
        PLACEMENT_LEVEL_ORDER.indexOf(a.level) - state.currentLevelIndex,
      ) -
      Math.abs(
        PLACEMENT_LEVEL_ORDER.indexOf(b.level) - state.currentLevelIndex,
      ),
  );
  return remaining[0];
}
