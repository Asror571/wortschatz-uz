import { describe, expect, it } from "vitest";
import {
  computeUpdatedRetention,
  defaultRetentionState,
} from "@/lib/retention/streak-xp-srs";

describe("Step 4: Real Streak, Streak Freeze & XP Engine", () => {
  it("starts a 1-day streak on first activity and accumulates same-day XP", () => {
    const s0 = defaultRetentionState("2026-12-06");
    const s1 = computeUpdatedRetention(s0, 25, "2026-12-06");
    expect(s1.streak).toBe(1);
    expect(s1.totalXp).toBe(25);
    expect(s1.todayLessons).toBe(1);

    const s2 = computeUpdatedRetention(s1, 30, "2026-12-06");
    expect(s2.streak).toBe(1);
    expect(s2.totalXp).toBe(55);
    expect(s2.todayLessons).toBe(2);
  });

  it("increments streak on consecutive days and uses 1 freeze when 1 day is missed", () => {
    const day1 = computeUpdatedRetention(
      defaultRetentionState("2026-12-01"),
      25,
      "2026-12-01",
    );
    const day2 = computeUpdatedRetention(day1, 25, "2026-12-02");
    expect(day2.streak).toBe(2);
    expect(day2.freezes).toBe(1);

    // Skipped Dec 3 -> returns Dec 4 -> consumes 1 freeze and preserves streak
    const day4 = computeUpdatedRetention(day2, 25, "2026-12-04");
    expect(day4.streak).toBe(3);
    expect(day4.freezes).toBe(0);
    expect(day4.lastFreezeUsedOn).toBe("2026-12-04");

    // Skips another day with 0 freezes left -> resets to 1
    const day6 = computeUpdatedRetention(day4, 25, "2026-12-06");
    expect(day6.streak).toBe(1);
    expect(day6.totalXp).toBe(100);
  });
});
