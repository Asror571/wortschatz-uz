import {
  dueAfterDays,
  initialState,
  review,
  type SrsState,
  type Box,
} from "./index";
export type Sm2 = { ease: number; interval: number; repetitions: number };
export type SchedulingEvidence = {
  scheduler_version?: "sm2-v1";
  mode: string;
  answer: string;
  assisted?: boolean;
};
/** Product mapping onto SM-2 quality 0–5. Recognition never earns Easy. */
export function answerQuality(
  correct: boolean,
  event: SchedulingEvidence,
): number {
  if (!correct) return 1;
  if (event.assisted) return 2;
  if (event.mode === "flashcard")
    return event.answer === "easy" ? 5 : event.answer === "hard" ? 3 : 4;
  return ["typing", "listening", "cloze"].includes(event.mode) ? 4 : 3;
}
/** Legacy state/due dates are untouched until a new versioned assessment arrives. */
export function scheduleReview(
  previous: SrsState | null,
  correct: boolean,
  now: Date,
  event: SchedulingEvidence,
): SrsState {
  if (!previous?.sm2 && event.scheduler_version !== "sm2-v1")
    return review(previous, correct, now);
  const state = previous ?? initialState(now);
  // Early successful practice must not manufacture multi-day retention.
  if (previous && correct && Date.parse(previous.due_at) > now.getTime())
    return { ...previous, last_reviewed_at: now.toISOString() };
  const old = state.sm2 ?? { ease: 2.5, interval: 0, repetitions: 0 };
  const q = answerQuality(correct, event);
  const ease = Math.max(
    1.3,
    Math.round((old.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)) * 100) /
      100,
  );
  const repetitions = q < 3 ? 0 : old.repetitions + 1;
  // The original SM-2 interval sequence is 1, 6, then ceil(previous interval * previous ease).
  const interval =
    q < 3
      ? 0
      : repetitions === 1
        ? 1
        : repetitions === 2
          ? 6
          : Math.min(3650, Math.ceil(old.interval * old.ease));
  const streak = q >= 4 ? state.correct_streak + 1 : 0;
  const box = (
    state.mastered && q >= 3
      ? 5
      : q < 3
        ? 1
        : interval < 3
          ? 2
          : interval < 7
            ? 3
            : interval < 21
              ? 4
              : 5
  ) as Box;
  return {
    ...state,
    box,
    correct_streak: streak,
    lapses: state.lapses + (correct ? 0 : 1),
    last_reviewed_at: now.toISOString(),
    due_at: dueAfterDays(now, interval),
    mastered: q >= 3 && (state.mastered || (interval >= 21 && streak >= 2)),
    sm2: { ease, interval, repetitions },
  };
}
