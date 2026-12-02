import { z } from "zod";
import { tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";
import { XP_RULES, levelFromXp } from "@/lib/xp/config";

export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(24)
  .regex(/^[a-z0-9_]+$/);

export const profilePatchSchema = z.object({
  display_name: z.string().trim().min(2).max(50),
  username: usernameSchema.nullable().optional(),
  level: z.enum(LEVELS).optional(),
  daily_goal: z.number().int().min(5).max(100).optional(),
  expected_updated_at: z.string().datetime().optional(),
});

export type BadgeItem = {
  id: "streak7" | "words100" | "accuracy90" | "tests3";
  emoji: string;
  unlocked: boolean;
  current: number;
  target: number;
  percent: number;
};

export type HeatmapCell = {
  day: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export function formatCompactNumber(value: number, locale = "uz"): string {
  if (!Number.isFinite(value)) return "0";
  if (Math.abs(value) >= 10000) {
    const k = Math.round((value / 1000) * 10) / 10;
    return `${k}k`;
  }
  const tag = locale === "ru" ? "ru-RU" : locale === "en" ? "en-US" : "uz-UZ";
  return new Intl.NumberFormat(tag).format(value);
}

export function computeTestAverage(
  attempts: Array<{ score: number; total_questions: number }>,
): { average: number; count: number } {
  const valid = attempts.filter((a) => a.total_questions > 0);
  if (valid.length === 0) return { average: 0, count: 0 };
  const sum = valid.reduce(
    (acc, a) => acc + Math.round((a.score / a.total_questions) * 100),
    0,
  );
  return { average: Math.round(sum / valid.length), count: valid.length };
}

export function build84DayHeatmap(
  activeDays: string[],
  now: Date,
): HeatmapCell[] {
  const counts = new Map<string, number>();
  for (const d of activeDays) {
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  const todayStr = tashkentDay(now);
  const todayMidnight = new Date(`${todayStr}T00:00:00.000Z`);
  const cells: HeatmapCell[] = [];
  for (let offset = 83; offset >= 0; offset--) {
    const d = new Date(todayMidnight.getTime() - offset * 86400000);
    const day = d.toISOString().slice(0, 10);
    const count = counts.get(day) ?? 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
    cells.push({ day, count, level });
  }
  return cells;
}

export function computeProfileStats(input: {
  words: Array<{ id: string }>;
  states: Record<
    string,
    {
      mastered: boolean;
      box: number;
      correct_streak: number;
      last_reviewed_at?: string | null;
    }
  >;
  activeDays: string[];
  daily: { reviews: number; correct: number };
  testAttempts?: Array<{ score: number; total_questions: number }>;
  serverTotalXp?: number | null;
  now: Date;
}) {
  const learnedWords = input.words.filter((w) => {
    const st = input.states[w.id];
    return Boolean(st && (st.mastered || st.box > 1 || st.correct_streak > 0));
  }).length;

  const uniqueDays = Array.from(new Set(input.activeDays));
  const streak = currentStreak(uniqueDays, input.now);
  const accuracy =
    input.daily.reviews > 0
      ? Math.round((input.daily.correct / input.daily.reviews) * 100)
      : 0;
  const { average: testAverage, count: testCount } = computeTestAverage(
    input.testAttempts ?? [],
  );
  const computedGuestXp =
    learnedWords * XP_RULES.NEW_WORD +
    input.daily.correct * XP_RULES.REVIEW_CORRECT +
    testCount * XP_RULES.TEST_COMPLETE;
  const xp =
    typeof input.serverTotalXp === "number"
      ? input.serverTotalXp
      : computedGuestXp;
  const levelInfo = levelFromXp(xp);
  const heatmap = build84DayHeatmap(input.activeDays, input.now);

  const badges: BadgeItem[] = [
    {
      id: "streak7",
      emoji: "🔥",
      unlocked: streak >= 7,
      current: Math.min(streak, 7),
      target: 7,
      percent: Math.min(100, Math.round((streak / 7) * 100)),
    },
    {
      id: "words100",
      emoji: "🌱",
      unlocked: learnedWords >= 100,
      current: Math.min(learnedWords, 100),
      target: 100,
      percent: Math.min(100, Math.round((learnedWords / 100) * 100)),
    },
    {
      id: "accuracy90",
      emoji: "🎯",
      unlocked: input.daily.reviews >= 5 && accuracy >= 90,
      current: Math.min(accuracy, 90),
      target: 90,
      percent: Math.min(100, Math.round((accuracy / 90) * 100)),
    },
    {
      id: "tests3",
      emoji: "🏆",
      unlocked: testCount >= 3,
      current: Math.min(testCount, 3),
      target: 3,
      percent: Math.min(100, Math.round((testCount / 3) * 100)),
    },
  ];

  return {
    learnedWords,
    streak,
    accuracy,
    todayReviews: input.daily.reviews,
    testAverage,
    testCount,
    xp,
    levelInfo,
    heatmap,
    badges,
  };
}

export function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "L";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
