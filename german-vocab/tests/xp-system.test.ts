import { describe, expect, it } from "vitest";
import {
  DAILY_XP_CAP,
  XP_RULES,
  applyDailyCap,
  levelFromXp,
  tashkentDayStartIso,
  xpForLevel,
} from "../lib/xp/config";
import { computeProfileStats } from "../lib/profile/metrics";

describe("centralized XP rules & level system", () => {
  it("defines exact centralized XP constants", () => {
    expect(XP_RULES.NEW_WORD).toBe(5);
    expect(XP_RULES.REVIEW_CORRECT).toBe(2);
    expect(XP_RULES.TEST_ANSWER_CORRECT).toBe(3);
    expect(XP_RULES.TEST_COMPLETE).toBe(10);
    expect(XP_RULES.TEST_PERFECT_BONUS).toBe(15);
    expect(XP_RULES.DAILY_GOAL_COMPLETE).toBe(20);
    expect(XP_RULES.STREAK_7_BONUS).toBe(30);
    expect(DAILY_XP_CAP).toBe(300);
  });

  it("computes progressive level thresholds and safe percentages", () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(300);
    expect(xpForLevel(4)).toBe(600);

    const l1 = levelFromXp(0);
    expect(l1.level).toBe(1);
    expect(l1.percent).toBe(0);
    expect(l1.remainingXp).toBe(100);

    const l2 = levelFromXp(150);
    expect(l2.level).toBe(2);
    expect(l2.currentLevelFloorXp).toBe(100);
    expect(l2.nextLevelXp).toBe(300);
    expect(l2.percent).toBe(25);
    expect(l2.remainingXp).toBe(150);

    const invalid = levelFromXp(Number.NaN);
    expect(invalid.level).toBe(1);
    expect(invalid.totalXp).toBe(0);
    expect(invalid.percent).toBe(0);
  });

  it("enforces daily XP cap cleanly", () => {
    expect(applyDailyCap(20, 0, 300)).toEqual({ granted: 20, capped: false });
    expect(applyDailyCap(25, 290, 300)).toEqual({ granted: 10, capped: true });
    expect(applyDailyCap(15, 300, 300)).toEqual({ granted: 0, capped: true });
  });

  it("computes Tashkent UTC+5 day start ISO correctly", () => {
    // 2026-12-02T19:30:00Z is 2026-12-03T00:30:00+05:00 in Tashkent
    const iso = tashkentDayStartIso(new Date("2026-12-02T19:30:00Z"));
    expect(iso).toBe("2026-12-02T19:00:00.000Z");
  });

  it("prefers authoritative serverTotalXp in profile stats", () => {
    const stats = computeProfileStats({
      words: [{ id: "w1" }],
      states: {
        w1: { mastered: true, box: 3, correct_streak: 2 },
      },
      activeDays: ["2026-12-02"],
      daily: { reviews: 1, correct: 1 },
      serverTotalXp: 420,
      now: new Date("2026-12-02T12:00:00Z"),
    });

    expect(stats.xp).toBe(420);
    expect(stats.levelInfo.level).toBe(3);
  });
});
