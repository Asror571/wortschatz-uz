import { describe, expect, it } from "vitest";
import {
  buildQuizOptions,
  calculateLessonXp,
  calculateStars,
  dayKeyInTimezone,
  evaluateGermanTyping,
  FARMING_DAILY_XP_CAP,
  getArticleRuleHint,
  IdempotentEventLedger,
  isLessonPassed,
  isStreakLostAsOf,
  recordStreakActivity,
  type QuizCandidateWord,
} from "@/packages/gamification";

describe("Phase 3 Gamification Core: XP, Stars & Unlock", () => {
  it("calculates +2/correct, +10 complete, +5 perfect bonus, +20 daily goal", () => {
    const perfect = calculateLessonXp({
      correctAnswers: 10,
      totalQuestions: 10,
      dailyGoalJustReached: true,
    });
    expect(perfect.answerXp).toBe(20);
    expect(perfect.completionXp).toBe(10);
    expect(perfect.perfectBonusXp).toBe(5);
    expect(perfect.dailyGoalXp).toBe(20);
    expect(perfect.cappedTotal).toBe(55);
    expect(perfect.wasCapped).toBe(false);

    const failed = calculateLessonXp({
      correctAnswers: 5,
      totalQuestions: 10,
    });
    expect(failed.completionXp).toBe(0);
    expect(failed.perfectBonusXp).toBe(0);
    expect(failed.cappedTotal).toBe(10);
  });

  it("enforces daily cap on farming-prone activities", () => {
    const capped = calculateLessonXp({
      correctAnswers: 10,
      totalQuestions: 10,
      activityKind: "matching",
      farmingXpEarnedToday: FARMING_DAILY_XP_CAP - 10,
    });
    expect(capped.rawTotal).toBe(35);
    expect(capped.cappedTotal).toBe(10);
    expect(capped.wasCapped).toBe(true);
  });

  it("computes stars (90/75/60) and >=60% unlock rule", () => {
    expect(calculateStars(95)).toBe(3);
    expect(calculateStars(90)).toBe(3);
    expect(calculateStars(89)).toBe(2);
    expect(calculateStars(75)).toBe(2);
    expect(calculateStars(60)).toBe(1);
    expect(calculateStars(59)).toBe(0);

    expect(isLessonPassed(60)).toBe(true);
    expect(isLessonPassed(59)).toBe(false);
  });
});

describe("Phase 3 Streak (Asia/Tashkent boundary, freeze, streak lost)", () => {
  it("uses Asia/Tashkent day boundary accurately", () => {
    // 2026-12-05T19:30:00Z is already 2026-12-06 00:30 in Asia/Tashkent (UTC+5)
    expect(
      dayKeyInTimezone(new Date("2026-12-05T19:30:00Z"), "Asia/Tashkent"),
    ).toBe("2026-12-06");
  });

  it("continues streak on consecutive day, consumes freeze on 1 missed day, and loses streak if gap exceeds freezes", () => {
    const day1 = recordStreakActivity(
      { currentDays: 0, longestDays: 0, lastActiveDay: null, freezesAvailable: 1 },
      new Date("2026-12-01T10:00:00Z"),
    );
    expect(day1.status).toBe("started");
    expect(day1.nextState.currentDays).toBe(1);

    const day2 = recordStreakActivity(
      day1.nextState,
      new Date("2026-12-02T10:00:00Z"),
    );
    expect(day2.status).toBe("continued");
    expect(day2.nextState.currentDays).toBe(2);

    // Miss Dec 3, play Dec 4 -> consumes 1 freeze
    const day4 = recordStreakActivity(
      day2.nextState,
      new Date("2026-12-04T10:00:00Z"),
    );
    expect(day4.status).toBe("frozen");
    expect(day4.freezesConsumed).toBe(1);
    expect(day4.nextState.freezesAvailable).toBe(0);
    expect(day4.nextState.currentDays).toBe(3);

    // Miss Dec 5 with 0 freezes -> streak lost
    expect(
      isStreakLostAsOf(day4.nextState, new Date("2026-12-06T10:00:00Z")),
    ).toBe(true);
    const day6 = recordStreakActivity(
      day4.nextState,
      new Date("2026-12-06T10:00:00Z"),
    );
    expect(day6.status).toBe("streak_lost");
    expect(day6.nextState.currentDays).toBe(1);
    expect(day6.nextState.longestDays).toBe(3);
  });
});

describe("Phase 3 Idempotent Offline Events, Typing, Article Hints & Distractors", () => {
  it("deduplicates offline replays by clientEventId", () => {
    const ledger = new IdempotentEventLedger();
    const ev = {
      clientEventId: "lesson_evt_123",
      lessonId: "a1-u1-l1",
      xpEarned: 35,
      stars: 3 as const,
      score: 100,
      createdAt: "2026-12-05T12:00:00Z",
    };

    expect(ledger.apply(ev)).toEqual({ applied: true, totalXp: 35 });
    expect(ledger.apply(ev)).toEqual({ applied: false, totalXp: 35 });
  });

  it("evaluates German typing with umlaut warnings, noun capitalization, and article-less partial credit", () => {
    const umlaut = evaluateGermanTyping("die Strasse", "Straße", {
      article: "die",
      isNoun: true,
    });
    expect(umlaut.accepted).toBe(true);
    expect(umlaut.credit).toBe(1);
    expect(umlaut.warningsUz.some((w) => w.includes("ß"))).toBe(true);

    const noArticleLower = evaluateGermanTyping("maedchen", "Mädchen", {
      article: "das",
      isNoun: true,
    });
    expect(noArticleLower.accepted).toBe(true);
    expect(noArticleLower.credit).toBe(0.75);
    expect(noArticleLower.warningsUz.some((w) => w.includes("ä"))).toBe(true);
    expect(noArticleLower.warningsUz.some((w) => w.includes("bosh harf"))).toBe(true);
  });

  it("returns suffix-specific article rule hints on mistakes", () => {
    expect(getArticleRuleHint("Zeitung", "die")).toContain("-ung");
    expect(getArticleRuleHint("Mädchen", "das")).toContain("-chen");
    expect(getArticleRuleHint("Lehrer", "der")).toContain("-er");
  });

  it("builds 4 unique quiz options preferring same POS, level, and topic", () => {
    const pool: QuizCandidateWord[] = [
      { id: "1", lemma: "Apfel", article: "der", pos: "noun", level: "A1", topic: "food", translationUz: "olma" },
      { id: "2", lemma: "Brot", article: "das", pos: "noun", level: "A1", topic: "food", translationUz: "non" },
      { id: "3", lemma: "Käse", article: "der", pos: "noun", level: "A1", topic: "food", translationUz: "pishloq" },
      { id: "4", lemma: "Milch", article: "die", pos: "noun", level: "A1", topic: "food", translationUz: "sut" },
      { id: "5", lemma: "laufen", pos: "verb", level: "B2", topic: "sport", translationUz: "yugurmoq" },
    ];
    const opts = buildQuizOptions(pool[0], pool, "de_uz", 7);
    expect(opts).toHaveLength(4);
    expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
    expect(new Set(opts.map((o) => o.label)).size).toBe(4);
    // Should pick same-POS/topic nouns over unrelated B2 verb
    expect(opts.some((o) => o.label === "yugurmoq")).toBe(false);
  });
});
