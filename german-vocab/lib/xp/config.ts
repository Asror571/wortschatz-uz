import { tashkentDay } from "@/lib/srs";

export const XP_RULES = {
  NEW_WORD: 5,
  REVIEW_CORRECT: 2,
  TEST_ANSWER_CORRECT: 3,
  TEST_COMPLETE: 10,
  TEST_PERFECT_BONUS: 15,
  DAILY_GOAL_COMPLETE: 20,
  STREAK_7_BONUS: 30,
} as const;

export type XpEventType =
  | "new_word"
  | "review_correct"
  | "test_answer"
  | "test_complete"
  | "test_perfect"
  | "daily_goal"
  | "streak_7"
  | "backfill";

export const DAILY_XP_CAP = 300;
export const XP_TIMEZONE = "Asia/Tashkent";

export type LevelInfo = {
  level: number;
  totalXp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number;
  remainingXp: number;
  percent: number;
};

/**
 * Progressive level threshold:
 * Level 1 starts at 0 XP (needs 100 XP -> Level 2 at 100).
 * Level L starts at 50 * (L - 1) * L XP.
 */
export function xpForLevel(level: number): number {
  const safe = Math.max(1, Math.floor(level));
  return 50 * (safe - 1) * safe;
}

export function levelFromXp(rawXp: number): LevelInfo {
  const totalXp = Number.isFinite(rawXp) && rawXp > 0 ? Math.floor(rawXp) : 0;
  let level = 1;
  while (xpForLevel(level + 1) <= totalXp) {
    level += 1;
  }
  const currentLevelFloorXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const span = Math.max(1, nextLevelXp - currentLevelFloorXp);
  const gainedInLevel = Math.max(0, totalXp - currentLevelFloorXp);
  const remainingXp = Math.max(0, nextLevelXp - totalXp);
  const percent = Math.min(100, Math.max(0, Math.round((gainedInLevel / span) * 100)));

  return {
    level,
    totalXp,
    currentLevelFloorXp,
    nextLevelXp,
    remainingXp,
    percent,
  };
}

export function tashkentDayStartIso(now = new Date()): string {
  const day = tashkentDay(now);
  // Asia/Tashkent is fixed UTC+05:00
  return new Date(`${day}T00:00:00+05:00`).toISOString();
}

export function applyDailyCap(
  requestedAmount: number,
  todayXpAlreadyEarned: number,
  cap = DAILY_XP_CAP,
): { granted: number; capped: boolean } {
  const safeReq = Math.max(0, Math.floor(requestedAmount));
  const safeToday = Math.max(0, Math.floor(todayXpAlreadyEarned));
  if (safeToday >= cap) return { granted: 0, capped: true };
  const available = cap - safeToday;
  const granted = Math.min(safeReq, available);
  return {
    granted,
    capped: safeToday + granted >= cap,
  };
}
