export const XP_VALUES = {
  CORRECT_ANSWER: 2,
  LESSON_COMPLETE: 10,
  PERFECT_BONUS: 5,
  DAILY_GOAL_REACHED: 20,
} as const;

export const FARMING_DAILY_XP_CAP = 100;
export const LESSON_PASS_THRESHOLD = 90;

export type XpActivityKind =
  | "lesson"
  | "matching"
  | "article_game"
  | "repeat_lesson"
  | "review";

export function calculateStars(scorePercent: number): 0 | 1 | 2 | 3 {
  if (scorePercent >= 96) return 3;
  if (scorePercent >= 92) return 2;
  if (scorePercent >= LESSON_PASS_THRESHOLD) return 1;
  return 0;
}

export function isLessonPassed(scorePercent: number): boolean {
  return scorePercent >= LESSON_PASS_THRESHOLD;
}

export interface LessonXpInput {
  correctAnswers: number;
  totalQuestions: number;
  activityKind?: XpActivityKind;
  farmingXpEarnedToday?: number;
  dailyGoalJustReached?: boolean;
}

export interface LessonXpBreakdown {
  answerXp: number;
  completionXp: number;
  perfectBonusXp: number;
  dailyGoalXp: number;
  rawTotal: number;
  cappedTotal: number;
  wasCapped: boolean;
}

const FARMING_PRONE: Set<XpActivityKind> = new Set([
  "matching",
  "article_game",
  "repeat_lesson",
]);

export function calculateLessonXp(input: LessonXpInput): LessonXpBreakdown {
  const correct = Math.max(0, Math.floor(input.correctAnswers));
  const total = Math.max(1, Math.floor(input.totalQuestions));
  const accuracy = Math.round((correct / total) * 100);
  const passed = isLessonPassed(accuracy);

  const answerXp = correct * XP_VALUES.CORRECT_ANSWER;
  const completionXp = passed ? XP_VALUES.LESSON_COMPLETE : 0;
  const perfectBonusXp = accuracy === 100 ? XP_VALUES.PERFECT_BONUS : 0;
  const dailyGoalXp = input.dailyGoalJustReached
    ? XP_VALUES.DAILY_GOAL_REACHED
    : 0;

  const rawTotal = answerXp + completionXp + perfectBonusXp + dailyGoalXp;
  const kind = input.activityKind ?? "lesson";

  if (FARMING_PRONE.has(kind)) {
    const alreadyEarned = Math.max(0, input.farmingXpEarnedToday ?? 0);
    const remaining = Math.max(0, FARMING_DAILY_XP_CAP - alreadyEarned);
    const cappedTotal = Math.min(rawTotal, remaining);
    return {
      answerXp,
      completionXp,
      perfectBonusXp,
      dailyGoalXp,
      rawTotal,
      cappedTotal,
      wasCapped: cappedTotal < rawTotal,
    };
  }

  return {
    answerXp,
    completionXp,
    perfectBonusXp,
    dailyGoalXp,
    rawTotal,
    cappedTotal: rawTotal,
    wasCapped: false,
  };
}
