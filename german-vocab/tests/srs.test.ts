import { describe, it, expect } from "vitest";
import {
  review,
  initialState,
  dueAfterDays,
  tashkentDay,
  buildQueue,
  isLeech,
  learningStatus,
  type Box,
} from "../lib/srs";
describe("Leitner SRS", () => {
  const now = new Date("2026-11-16T18:59:59Z");
  it("uses the Tashkent day boundary, independent of machine timezone", () => {
    expect(tashkentDay(now)).toBe("2026-11-16");
    expect(tashkentDay(new Date("2026-11-16T19:00:00Z"))).toBe("2026-11-17");
    expect(dueAfterDays(now, 1)).toBe("2026-11-16T19:00:00.000Z");
    expect(dueAfterDays(new Date("2026-11-16T19:00:00Z"), 1)).toBe(
      "2026-11-17T19:00:00.000Z",
    );
  });
  it.each([
    [1, 2, 1],
    [2, 3, 3],
    [3, 4, 7],
    [4, 5, 21],
    [5, 5, 21],
  ] as const)(
    "box %i advances to %i with interval %i days",
    (box, next, days) => {
      const before = { ...initialState(now), box: box as Box };
      const after = review(before, true, now);
      expect(after.box).toBe(next);
      expect(after.due_at).toBe(dueAfterDays(now, days));
      expect(before.box).toBe(box);
    },
  );
  it("errors reset to box 1 and repeat in this session", () => {
    const previous = {
      ...initialState(now),
      box: 5 as Box,
      correct_streak: 8,
      lapses: 4,
      mastered: true,
    };
    const next = review(previous, false, now);
    expect(next).toMatchObject({
      box: 1,
      correct_streak: 0,
      lapses: 5,
      mastered: false,
      due_at: now.toISOString(),
    });
    expect(isLeech(next)).toBe(true);
  });
  it("mastery requires box 5 and at least two consecutive correct answers", () => {
    expect(review({ ...initialState(now), box: 4 }, true, now).mastered).toBe(
      false,
    );
    expect(
      review({ ...initialState(now), box: 4, correct_streak: 1 }, true, now)
        .mastered,
    ).toBe(true);
  });
  it("does not mutate inputs and preserves first-seen timestamps", () => {
    const original = Object.freeze(initialState(now));
    expect(
      review(original, true, new Date("2026-11-17T10:00:00Z")).first_seen_at,
    ).toBe(original.first_seen_at);
  });
  it("puts due reviews before new words and excludes future words", () => {
    const words = [{ id: "new" }, { id: "future" }, { id: "due" }];
    const states = {
      due: initialState(now),
      future: { ...initialState(now), due_at: "2026-12-01T00:00:00Z" },
    };
    expect(buildQueue(words, states, now, 10).map((w) => w.id)).toEqual([
      "due",
      "new",
    ]);
  });
  it("enforces daily new/review limits including negative remainder", () => {
    const words = Array.from({ length: 150 }, (_, i) => ({ id: `${i}` }));
    expect(buildQueue(words, {}, now, 100)).toHaveLength(20);
    expect(buildQueue(words, {}, now, -1)).toHaveLength(0);
    const states = Object.fromEntries(
      words.map((w) => [w.id, initialState(now)]),
    );
    expect(buildQueue(words, states, now, 10, 200)).toHaveLength(100);
    expect(buildQueue(words, states, now, 10, -1)).toHaveLength(0);
  });
  it("maps learner-facing states", () => {
    expect(learningStatus(undefined)).toBe("new");
    expect(learningStatus(initialState(now))).toBe("learning");
    expect(learningStatus({ ...initialState(now), box: 3 })).toBe("reviewing");
    expect(
      learningStatus({ ...initialState(now), box: 5, mastered: true }),
    ).toBe("mastered");
  });
});
