import { describe, expect, it } from "vitest";
import {
  computeProfileStats,
  computeTestAverage,
  formatCompactNumber,
  profilePatchSchema,
  userInitials,
  usernameSchema,
} from "../lib/profile/metrics";

const sampleWords = [{ id: "w1" }, { id: "w2" }];

describe("profile metrics & validation", () => {
  it("returns zeroed stats for a brand-new user with no activity", () => {
    const stats = computeProfileStats({
      words: sampleWords,
      states: {},
      activeDays: [],
      daily: { reviews: 0, correct: 0 },
      testAttempts: [],
      now: new Date("2026-12-02T12:00:00Z"),
    });

    expect(stats.learnedWords).toBe(0);
    expect(stats.streak).toBe(0);
    expect(stats.accuracy).toBe(0);
    expect(stats.testAverage).toBe(0);
    expect(stats.testCount).toBe(0);
    expect(stats.xp).toBe(0);
    expect(stats.heatmap).toHaveLength(84);
    expect(stats.badges.every((b) => !b.unlocked)).toBe(true);
  });

  it("computes Tashkent UTC+5 streak without double-counting same day", () => {
    const stats = computeProfileStats({
      words: sampleWords,
      states: {
        w1: {
          box: 3,
          correct_streak: 2,
          mastered: true,
          last_reviewed_at: "2026-12-02T10:00:00Z",
        },
      },
      // Repeated same day 2026-12-02 should count once
      activeDays: ["2026-12-02", "2026-12-02", "2026-12-01", "2026-11-30"],
      daily: { reviews: 5, correct: 5 },
      testAttempts: [{ score: 8, total_questions: 10 }],
      // 2026-12-02T19:30:00Z is 2026-12-03 00:30 in Tashkent (UTC+5)
      now: new Date("2026-12-02T18:30:00Z"),
    });

    expect(stats.learnedWords).toBe(1);
    expect(stats.streak).toBe(3);
    expect(stats.accuracy).toBe(100);
    expect(stats.testAverage).toBe(80);
    expect(stats.badges.find((b) => b.id === "accuracy90")?.unlocked).toBe(true);
  });

  it("handles zero-division safely in computeTestAverage", () => {
    expect(computeTestAverage([])).toEqual({ average: 0, count: 0 });
    expect(computeTestAverage([{ score: 0, total_questions: 0 }])).toEqual({
      average: 0,
      count: 0,
    });
  });

  it("formats compact numbers for 10,000+ values", () => {
    expect(formatCompactNumber(12500, "uz")).toBe("12.5k");
    expect(formatCompactNumber(0, "uz")).toBe("0");
  });

  it("validates username and profilePatchSchema strictly and strips unknown role", () => {
    expect(usernameSchema.safeParse("asror_uz").success).toBe(true);
    expect(usernameSchema.safeParse("ab").success).toBe(false);
    expect(usernameSchema.safeParse("bad name!").success).toBe(false);

    const parsed = profilePatchSchema.parse({
      display_name: "Asror Karimov",
      username: "asror_uz",
      level: "B1",
      daily_goal: 25,
      role: "admin",
    });
    expect("role" in parsed).toBe(false);
    expect(parsed.level).toBe("B1");
  });

  it("generates initials fallback cleanly", () => {
    expect(userInitials("Asror Karimov")).toBe("AK");
    expect(userInitials("Lummeo")).toBe("LU");
    expect(userInitials("")).toBe("L");
  });
});
