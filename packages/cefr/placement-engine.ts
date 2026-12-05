export type PlacementCefrLevel = "A0" | "A1" | "A2" | "B1" | "B2";

const LEVEL_ORDER: PlacementCefrLevel[] = ["A0", "A1", "A2", "B1", "B2"];

export interface PlacementItem {
  id: string;
  level: PlacementCefrLevel;
  difficulty: number; // 0=A0, 1=A1, 2=A2, 3=B1, 4=B2
  promptDe: string;
  promptUz: string;
  options: string[];
  correctIndex: number;
}

export interface PlacementSessionState {
  theta: number; // continuous ability estimate in [0, 4], starts at 2.0 (A2)
  stepSize: number;
  answeredCount: number;
  maxItems: number;
  minItems: number;
  recentCorrect: boolean[];
  history: Array<{ level: PlacementCefrLevel; correct: boolean; difficulty: number }>;
  converged: boolean;
}

export interface PlacementResult {
  estimatedLevel: PlacementCefrLevel;
  confidence: number; // 0..100
  itemCount: number;
  recommendedPath: string;
  disclaimerUz: string;
}

export function createPlacementSession(
  minItems = 15,
  maxItems = 25,
): PlacementSessionState {
  return {
    theta: 2.0, // Start at A2 per spec
    stepSize: 0.75,
    answeredCount: 0,
    maxItems: Math.min(30, maxItems),
    minItems,
    recentCorrect: [],
    history: [],
    converged: false,
  };
}

export function nextDifficultyLevel(state: PlacementSessionState): PlacementCefrLevel {
  const idx = Math.max(0, Math.min(4, Math.round(state.theta)));
  return LEVEL_ORDER[idx];
}

/**
 * Adaptive staircase update with decaying step size:
 * - Starts at A2 (theta = 2.0)
 * - Moves up on correct, down on wrong
 * - Converges cleanly within 15..25 items (hard ceiling <= 30)
 */
export function recordPlacementAnswer(
  state: PlacementSessionState,
  correct: boolean,
): PlacementSessionState {
  const difficulty = Math.max(0, Math.min(4, Math.round(state.theta)));
  const level = LEVEL_ORDER[difficulty];

  const delta = correct ? state.stepSize : -state.stepSize;
  const nextTheta = Math.max(0, Math.min(4, state.theta + delta));
  const nextCount = state.answeredCount + 1;

  // Decay step size smoothly so theta stabilizes around true ability
  const nextStep = Math.max(0.12, state.stepSize * 0.88);
  const nextRecent = [...state.recentCorrect.slice(-5), correct];
  const nextHistory = [...state.history, { level, correct, difficulty }];

  // Early convergence once minItems reached and stepSize small or extreme mastered/struggling
  const last5 = nextRecent.slice(-5);
  const allWrongAtBottom = nextCount >= 6 && nextTheta <= 0.15 && last5.every((v) => !v);
  const allRightAtTop = nextCount >= 10 && nextTheta >= 3.85 && last5.every((v) => v);
  const stabilized = nextCount >= state.minItems && nextStep <= 0.16;
  const hitCeiling = nextCount >= state.maxItems;

  return {
    ...state,
    theta: nextTheta,
    stepSize: nextStep,
    answeredCount: nextCount,
    recentCorrect: nextRecent,
    history: nextHistory,
    converged: allWrongAtBottom || allRightAtTop || stabilized || hitCeiling,
  };
}

export function finalizePlacement(state: PlacementSessionState): PlacementResult {
  const idx = Math.max(0, Math.min(4, Math.round(state.theta)));
  const estimatedLevel = LEVEL_ORDER[idx];
  const confidence = Math.min(
    98,
    Math.max(60, Math.round(65 + (state.answeredCount / state.maxItems) * 30)),
  );
  const recommendedPath =
    estimatedLevel === "A0"
      ? "/a0"
      : `/roadmap?level=${estimatedLevel}`;

  return {
    estimatedLevel,
    confidence,
    itemCount: state.answeredCount,
    recommendedPath,
    disclaimerUz:
      "Bu taxminiy daraja — mashq natijasi, rasmiy Goethe/ÖSD/telc imtihoni emas.",
  };
}
