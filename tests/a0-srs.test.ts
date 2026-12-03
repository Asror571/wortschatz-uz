import { describe, expect, it } from "vitest";
import {
  getDueReviewCards,
  scheduleFsrsCard,
  updateStreakWithWeekendFreeze,
  type FsrsCard,
} from "@/lib/a0/srs-queue";
import { A0_FINAL_CHECK_QUESTIONS, A0_UNITS } from "@/lib/a0/curriculum";

describe("A0 FSRS scheduler, weekend freeze, and curriculum", () => {
  it("increases stability on 'good'/'easy' and resets reps on 'again'", () => {
    const base: FsrsCard = {
      itemKey: "w-haus",
      german: "das Haus",
      uzbek: "uy",
      article: "das",
      stability: 1,
      difficulty: 5,
      reps: 0,
      lapses: 0,
      dueAt: "2026-12-01T00:00:00.000Z",
    };

    const good = scheduleFsrsCard(
      base,
      "good",
      new Date("2026-12-03T10:00:00Z"),
    );
    expect(good.reps).toBe(1);
    expect(good.stability).toBeGreaterThan(1);

    const again = scheduleFsrsCard(
      good,
      "again",
      new Date("2026-12-04T10:00:00Z"),
    );
    expect(again.reps).toBe(0);
    expect(again.lapses).toBe(1);
  });

  it("protects streak over Saturday and Sunday via weekend freeze", () => {
    // 2026-12-04 is Friday, 2026-12-07 is Monday
    const next = updateStreakWithWeekendFreeze(
      { streakDays: 5, lastActiveDate: "2026-12-04", weekendFreezeUsed: false },
      new Date("2026-12-07T09:00:00Z"),
    );
    expect(next.streakDays).toBe(6);
    expect(next.weekendFreezeUsed).toBe(true);
  });

  it("returns due cards capped at 10 for daily Takrorlash", () => {
    const cards: Record<string, FsrsCard> = {};
    for (let i = 0; i < 14; i++) {
      cards[`k-${i}`] = {
        itemKey: `k-${i}`,
        german: `Wort ${i}`,
        uzbek: `So‘z ${i}`,
        stability: 1,
        difficulty: 5,
        reps: 0,
        lapses: 0,
        dueAt: "2026-12-01T00:00:00.000Z",
      };
    }
    const due = getDueReviewCards(cards, 10, new Date("2026-12-03T10:00:00Z"));
    expect(due.length).toBe(10);
  });

  it("contains all 7 A0 units and 12-question A0 Final Check", () => {
    expect(A0_UNITS.length).toBe(7);
    expect(A0_FINAL_CHECK_QUESTIONS.length).toBe(12);
    for (const unit of A0_UNITS) {
      expect(unit.lessons.length).toBeGreaterThanOrEqual(5);
    }
  });
});
