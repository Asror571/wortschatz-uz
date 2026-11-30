import { it, expect } from "vitest";
import {
  scheduleReview,
  answerQuality,
  type SchedulingEvidence,
} from "../lib/srs/sm2";
import { initialState, review, dueAfterDays } from "../lib/srs";
const now = new Date("2026-11-19T18:59:59Z");
const event: SchedulingEvidence = {
  scheduler_version: "sm2-v1",
  mode: "typing",
  answer: "test",
};
it("preserves legacy replay byte-for-byte and does not mutate legacy state", () => {
  const before = Object.freeze({ ...initialState(now), box: 3 as const });
  expect(
    scheduleReview(before, true, now, { mode: "typing", answer: "test" }),
  ).toEqual(review(before, true, now));
  expect(before.sm2).toBeUndefined();
});
it("uses SM-2 1/6/15 day intervals and Tashkent midnight", () => {
  let state = scheduleReview(null, true, now, event);
  expect(state.sm2).toEqual({ ease: 2.5, interval: 1, repetitions: 1 });
  expect(state.due_at).toBe("2026-11-19T19:00:00.000Z");
  state = scheduleReview(state, true, new Date(state.due_at), event);
  expect(state.sm2?.interval).toBe(6);
  state = scheduleReview(state, true, new Date(state.due_at), event);
  expect(state.sm2?.interval).toBe(15);
});
it("early successful practice never advances intervals or creates mastery", () => {
  const before = scheduleReview(null, true, now, event);
  const after = scheduleReview(before, true, now, {
    ...event,
    mode: "flashcard",
    answer: "easy",
  });
  expect(after.sm2).toEqual(before.sm2);
  expect(after.due_at).toBe(before.due_at);
  expect(after.mastered).toBe(false);
});
it("legacy future due dates remain unchanged at lazy migration", () => {
  const old = {
    ...initialState(now),
    box: 5 as const,
    due_at: dueAfterDays(now, 21),
    mastered: true,
  };
  expect(scheduleReview(old, true, now, event)).toEqual({
    ...old,
    last_reviewed_at: now.toISOString(),
  });
});
it("failure resets repetition and due time; ease is bounded", () => {
  let state = scheduleReview(null, false, now, event);
  for (let i = 0; i < 20; i++) state = scheduleReview(state, false, now, event);
  expect(state.sm2).toMatchObject({ ease: 1.3, interval: 0, repetitions: 0 });
  expect(state.lapses).toBe(21);
  expect(state.mastered).toBe(false);
});
it("assistance cannot advance mastery and does not count as an incorrect answer", () => {
  const state = scheduleReview(null, true, now, { ...event, assisted: true });
  expect(state.sm2?.repetitions).toBe(0);
  expect(state.mastered).toBe(false);
  expect(state.lapses).toBe(0);
  expect(state.due_at).toBe(now.toISOString());
});
it("only flashcard self-ratings can request Easy; MC is capped", () => {
  expect(
    answerQuality(true, {
      ...event,
      mode: "multiple_choice_de_uz",
      answer: "easy",
    }),
  ).toBe(3);
  for (const [answer, q] of [
    ["hard", 3],
    ["good", 4],
    ["easy", 5],
  ] as const)
    expect(answerQuality(true, { ...event, mode: "flashcard", answer })).toBe(
      q,
    );
  expect(
    answerQuality(false, { ...event, mode: "flashcard", answer: "again" }),
  ).toBe(1);
});
it("failed or assisted reviews revoke mastery; review history timestamps survive", () => {
  const old = {
    ...initialState(now),
    mastered: true,
    box: 5 as const,
    sm2: { ease: 2.5, interval: 40, repetitions: 4 },
  };
  const next = scheduleReview(old, false, now, event);
  expect(next.mastered).toBe(false);
  expect(next.first_seen_at).toBe(old.first_seen_at);
});

it("a correct due review does not erase established legacy mastery during lazy migration", () => {
  const old = {
    ...initialState(now),
    box: 5 as const,
    mastered: true,
    correct_streak: 5,
  };
  const next = scheduleReview(old, true, now, event);
  expect(next.mastered).toBe(true);
  expect(next.box).toBe(5);
  expect(next.first_seen_at).toBe(old.first_seen_at);
});
