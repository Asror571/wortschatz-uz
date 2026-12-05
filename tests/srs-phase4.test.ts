import { describe, expect, it } from "vitest";
import {
  buildDailyReviewQueue,
  buildDueReminderPayload,
  buildReviewCalendar,
  clampEase,
  computeIntervalDays,
  createNewSrsCard,
  formatDayInTimezone,
  getDueCount,
  getFigmaStage,
  getFigmaStageLabel,
  getStageSummary,
  isCardDueOnDay,
  reviewSrsCard,
  shouldTriggerDueReminder,
  type SrsCardState,
} from "@/packages/srs";

const DAY_MS = 86_400_000;

describe("Phase 4 SRS Engine (Leitner boxes, intervals, timezone, 30-day sim)", () => {
  const baseNow = new Date("2026-12-05T08:00:00Z");

  // 1-4: Figma stage mapping & labels
  it("1. maps box 0 to O'rganilyapti", () => {
    expect(getFigmaStage(0)).toBe("organilyapti");
    expect(getFigmaStageLabel("organilyapti")).toBe("O‘rganilyapti");
  });

  it("2. maps box 1 to O'rganilyapti", () => {
    expect(getFigmaStage(1)).toBe("organilyapti");
  });

  it("3. maps box 2 to O'rganildi", () => {
    expect(getFigmaStage(2)).toBe("organildi");
    expect(getFigmaStageLabel("organildi")).toBe("O‘rganildi");
  });

  it("4. maps box 3 to Unutilmaydi", () => {
    expect(getFigmaStage(3)).toBe("unutilmaydi");
    expect(getFigmaStageLabel("unutilmaydi")).toBe("Unutilmaydi");
  });

  // 5-9: Intervals & ease clamping
  it("5. computes box 0 interval as same day (0 days)", () => {
    expect(computeIntervalDays(0, 2.5)).toBe(0);
  });

  it("6. computes box 1 interval as 1 day", () => {
    expect(computeIntervalDays(1, 2.5)).toBe(1);
  });

  it("7. computes box 2 interval as 3 days at low ease and 4 days at higher ease", () => {
    expect(computeIntervalDays(2, 2.0)).toBe(3);
    expect(computeIntervalDays(2, 2.6)).toBe(4);
  });

  it("8. computes box 3 interval within 7-14 days growing with ease and streak", () => {
    const low = computeIntervalDays(3, 1.3, 0);
    const mid = computeIntervalDays(3, 2.5, 1);
    const high = computeIntervalDays(3, 3.0, 2);
    expect(low).toBeGreaterThanOrEqual(7);
    expect(high).toBeLessThanOrEqual(14);
    expect(mid).toBeGreaterThan(low);
    expect(high).toBeGreaterThanOrEqual(mid);
  });

  it("9. clamps ease strictly within [1.3, 3.0]", () => {
    expect(clampEase(0.5)).toBe(1.3);
    expect(clampEase(4.5)).toBe(3.0);
    expect(clampEase(2.456)).toBe(2.46);
  });

  // 10-16: Card transitions & mastery
  it("10. creates new card at box 0 due immediately", () => {
    const c = createNewSrsCard("w1", baseNow);
    expect(c.box).toBe(0);
    expect(c.mastered).toBe(false);
    expect(c.reviewCount).toBe(0);
    expect(c.dueAt).toBe(baseNow.toISOString());
  });

  it("11. promotes box 0 -> box 1 on first correct review", () => {
    const c = createNewSrsCard("w1", baseNow);
    const out = reviewSrsCard(c, true, baseNow);
    expect(out.nextCard.box).toBe(1);
    expect(out.intervalDays).toBe(1);
    expect(out.justMastered).toBe(false);
  });

  it("12. promotes box 1 -> box 2 on correct review", () => {
    const c1 = reviewSrsCard(createNewSrsCard("w1", baseNow), true, baseNow).nextCard;
    const out = reviewSrsCard(c1, true, new Date(baseNow.getTime() + DAY_MS));
    expect(out.nextCard.box).toBe(2);
    expect(out.intervalDays).toBeGreaterThanOrEqual(3);
    expect(out.intervalDays).toBeLessThanOrEqual(4);
  });

  it("13. promotes box 2 -> box 3 on correct review", () => {
    let c = createNewSrsCard("w1", baseNow);
    c = reviewSrsCard(c, true, baseNow).nextCard;
    c = reviewSrsCard(c, true, baseNow).nextCard;
    const out = reviewSrsCard(c, true, baseNow);
    expect(out.nextCard.box).toBe(3);
    expect(out.nextCard.consecutiveBox3).toBe(0);
    expect(out.nextCard.mastered).toBe(false);
  });

  it("14. marks card mastered after 3 consecutive correct answers at box 3", () => {
    let c = createNewSrsCard("w1", baseNow);
    // 0->1->2->3
    c = reviewSrsCard(c, true, baseNow).nextCard;
    c = reviewSrsCard(c, true, baseNow).nextCard;
    c = reviewSrsCard(c, true, baseNow).nextCard;
    // 3 consecutive at box 3
    const r1 = reviewSrsCard(c, true, baseNow);
    expect(r1.nextCard.consecutiveBox3).toBe(1);
    expect(r1.nextCard.mastered).toBe(false);

    const r2 = reviewSrsCard(r1.nextCard, true, baseNow);
    expect(r2.nextCard.consecutiveBox3).toBe(2);
    expect(r2.nextCard.mastered).toBe(false);

    const r3 = reviewSrsCard(r2.nextCard, true, baseNow);
    expect(r3.nextCard.consecutiveBox3).toBe(3);
    expect(r3.nextCard.mastered).toBe(true);
    expect(r3.justMastered).toBe(true);
  });

  it("15. demotes box 3 card down to box 1 on wrong answer and resets streak/mastery", () => {
    let c = createNewSrsCard("w1", baseNow);
    for (let i = 0; i < 6; i++) c = reviewSrsCard(c, true, baseNow).nextCard;
    expect(c.mastered).toBe(true);

    const fail = reviewSrsCard(c, false, baseNow);
    expect(fail.nextCard.box).toBe(1);
    expect(fail.nextCard.consecutiveBox3).toBe(0);
    expect(fail.nextCard.mastered).toBe(false);
    expect(fail.nextCard.lapses).toBe(1);
    expect(fail.nextCard.ease).toBeLessThan(c.ease);
  });

  it("16. keeps wrong box 0 card at box 1 with 1 day interval", () => {
    const c = createNewSrsCard("w1", baseNow);
    const fail = reviewSrsCard(c, false, baseNow);
    expect(fail.nextCard.box).toBe(1);
    expect(fail.intervalDays).toBe(1);
  });

  // 17-20: Timezone edge cases
  it("17. handles Asia/Tashkent UTC+5 midnight rollover cleanly", () => {
    // 18:59 UTC = 23:59 Tashkent (Dec 5); 19:01 UTC = 00:01 Tashkent (Dec 6)
    expect(formatDayInTimezone(new Date("2026-12-05T18:59:00Z"), "Asia/Tashkent")).toBe("2026-12-05");
    expect(formatDayInTimezone(new Date("2026-12-05T19:01:00Z"), "Asia/Tashkent")).toBe("2026-12-06");
  });

  it("18. makes a card due immediately after Tashkent midnight", () => {
    const c = createNewSrsCard("w1", new Date("2026-12-05T10:00:00Z"));
    const reviewed = reviewSrsCard(c, true, new Date("2026-12-05T10:00:00Z")).nextCard;
    // dueAt is 2026-12-06T10:00:00Z -> Tashkent day 2026-12-06
    expect(isCardDueOnDay(reviewed, new Date("2026-12-05T18:55:00Z"), "Asia/Tashkent")).toBe(false);
    expect(isCardDueOnDay(reviewed, new Date("2026-12-05T19:05:00Z"), "Asia/Tashkent")).toBe(true);
  });

  it("19. handles Europe/Berlin DST transition dates without drift", () => {
    // March 29, 2026 is EU spring forward
    expect(formatDayInTimezone(new Date("2026-03-29T01:30:00Z"), "Europe/Berlin")).toBe("2026-03-29");
    expect(formatDayInTimezone(new Date("2026-03-28T22:59:00Z"), "Europe/Berlin")).toBe("2026-03-28");
  });

  it("20. handles negative UTC offset (America/New_York)", () => {
    expect(formatDayInTimezone(new Date("2026-12-06T03:00:00Z"), "America/New_York")).toBe("2026-12-05");
  });

  // 21-25: Daily queue, calendar, stage summary & reminders
  it("21. prioritizes due cards before new cards and caps new cards at dailyGoal", () => {
    const oldDue: SrsCardState = {
      ...createNewSrsCard("due-1", new Date(baseNow.getTime() - 2 * DAY_MS)),
      box: 1,
      reviewCount: 1,
      dueAt: new Date(baseNow.getTime() - DAY_MS).toISOString(),
    };
    const new1 = createNewSrsCard("new-1", baseNow);
    const new2 = createNewSrsCard("new-2", baseNow);
    const new3 = createNewSrsCard("new-3", baseNow);

    const q = buildDailyReviewQueue([new1, new2, new3, oldDue], baseNow, 2);
    expect(q.dueWords.map((c) => c.wordId)).toEqual(["due-1"]);
    expect(q.newWords.map((c) => c.wordId)).toEqual(["new-1"]);
    expect(q.queue.map((c) => c.wordId)).toEqual(["due-1", "new-1"]);
  });

  it("22. excludes mastered cards from daily queue and due count", () => {
    const mastered: SrsCardState = {
      ...createNewSrsCard("m1", baseNow),
      box: 3,
      mastered: true,
      reviewCount: 6,
      dueAt: new Date(baseNow.getTime() - DAY_MS).toISOString(),
    };
    expect(getDueCount([mastered], baseNow)).toBe(0);
    expect(buildDailyReviewQueue([mastered], baseNow, 10).queue).toHaveLength(0);
  });

  it("23. builds 7-day review calendar rolling overdue cards into today", () => {
    const overdue: SrsCardState = {
      ...createNewSrsCard("o1", baseNow),
      box: 1,
      reviewCount: 1,
      dueAt: new Date(baseNow.getTime() - 3 * DAY_MS).toISOString(),
    };
    const inTwoDays: SrsCardState = {
      ...createNewSrsCard("f1", baseNow),
      box: 2,
      reviewCount: 2,
      dueAt: new Date(baseNow.getTime() + 2 * DAY_MS).toISOString(),
    };
    const cal = buildReviewCalendar([overdue, inTwoDays], baseNow, 7, "Asia/Tashkent");
    expect(cal).toHaveLength(7);
    expect(cal[0].isToday).toBe(true);
    expect(cal[0].dueCount).toBe(1);
    expect(cal[2].dueCount).toBe(1);
  });

  it("24. summarizes pipeline stage counts and difficult words (lapses >= 2)", () => {
    const cards: SrsCardState[] = [
      createNewSrsCard("a", baseNow), // box 0 -> organilyapti
      { ...createNewSrsCard("b", baseNow), box: 1, lapses: 2 }, // organilyapti + difficult
      { ...createNewSrsCard("c", baseNow), box: 2 }, // organildi
      { ...createNewSrsCard("d", baseNow), box: 3, mastered: true }, // unutilmaydi + mastered
    ];
    expect(getStageSummary(cards)).toEqual({
      organilyapti: 2,
      organildi: 1,
      unutilmaydi: 1,
      mastered: 1,
      difficult: 1,
    });
  });

  it("25. triggers due reminder only when reminder_time matches local time and dueCount > 0", () => {
    // 14:00 UTC = 19:00 Asia/Tashkent
    const tashkent19 = new Date("2026-12-05T14:00:00Z");
    expect(shouldTriggerDueReminder("19:00", 5, tashkent19, "Asia/Tashkent")).toBe(true);
    expect(shouldTriggerDueReminder("19:00", 0, tashkent19, "Asia/Tashkent")).toBe(false);
    expect(shouldTriggerDueReminder("20:00", 5, tashkent19, "Asia/Tashkent")).toBe(false);
    expect(shouldTriggerDueReminder(null, 5, tashkent19, "Asia/Tashkent")).toBe(false);

    const payload = buildDueReminderPayload(5);
    expect(payload.dueCount).toBe(5);
    expect(payload.url).toContain("/words");
  });

  // 26-28: 30-day simulated learning loop
  it("26. simulates 30 consecutive days of daily reviews and progresses words to mastered", () => {
    let cards: SrsCardState[] = Array.from({ length: 12 }, (_, i) =>
      createNewSrsCard(`sim-${i + 1}`, baseNow),
    );

    let totalReviews = 0;
    for (let day = 0; day < 30; day++) {
      const today = new Date(baseNow.getTime() + day * DAY_MS);
      const { queue } = buildDailyReviewQueue(cards, today, 4, "Asia/Tashkent");
      for (const item of queue) {
        // Simulate 1 occasional mistake on sim-12 at day 3, otherwise correct
        const isCorrect = !(item.wordId === "sim-12" && day === 3);
        const { nextCard } = reviewSrsCard(item, isCorrect, today);
        cards = cards.map((c) => (c.wordId === nextCard.wordId ? nextCard : c));
        totalReviews += 1;
      }
    }

    const summaryDay30 = getStageSummary(cards);
    expect(totalReviews).toBeGreaterThan(40);
    expect(summaryDay30.unutilmaydi).toBeGreaterThanOrEqual(10);
    expect(cards.filter((c) => c.consecutiveBox3 >= 1).length).toBeGreaterThanOrEqual(4);

    // Day 30 queue is accurate: only cards due on or before day 30, never mastered
    const day30 = new Date(baseNow.getTime() + 30 * DAY_MS);
    const day30Queue = buildDailyReviewQueue(cards, day30, 10, "Asia/Tashkent");
    expect(day30Queue.queue.every((c) => !c.mastered && isCardDueOnDay(c, day30, "Asia/Tashkent"))).toBe(true);

    // Continuing through day 45 completes 3 consecutive box-3 reviews -> mastered
    for (let day = 30; day < 46; day++) {
      const today = new Date(baseNow.getTime() + day * DAY_MS);
      const { queue } = buildDailyReviewQueue(cards, today, 10, "Asia/Tashkent");
      for (const item of queue) {
        const { nextCard } = reviewSrsCard(item, true, today);
        cards = cards.map((c) => (c.wordId === nextCard.wordId ? nextCard : c));
      }
    }
    expect(getStageSummary(cards).mastered).toBeGreaterThanOrEqual(4);
  });

  it("27. sorts older overdue cards ahead of newer due cards in daily queue", () => {
    const older: SrsCardState = {
      ...createNewSrsCard("older", baseNow),
      box: 2,
      reviewCount: 2,
      dueAt: new Date(baseNow.getTime() - 5 * DAY_MS).toISOString(),
    };
    const newer: SrsCardState = {
      ...createNewSrsCard("newer", baseNow),
      box: 1,
      reviewCount: 1,
      dueAt: new Date(baseNow.getTime() - 1 * DAY_MS).toISOString(),
    };
    const q = buildDailyReviewQueue([newer, older], baseNow, 10);
    expect(q.dueWords.map((c) => c.wordId)).toEqual(["older", "newer"]);
  });

  it("28. allows exceeding dailyGoal if more due cards already exist (never drops due reviews)", () => {
    const dueCards = Array.from({ length: 8 }, (_, i) => ({
      ...createNewSrsCard(`d-${i}`, baseNow),
      box: 1 as const,
      reviewCount: 1,
      dueAt: new Date(baseNow.getTime() - DAY_MS).toISOString(),
    }));
    const newCard = createNewSrsCard("n-1", baseNow);
    const q = buildDailyReviewQueue([...dueCards, newCard], baseNow, 5);
    expect(q.dueWords).toHaveLength(8);
    expect(q.newWords).toHaveLength(0);
    expect(q.queue).toHaveLength(8);
  });
});
