export type Box = 1 | 2 | 3 | 4 | 5;
export type SrsState = {
  box: Box;
  sm2?: { ease: number; interval: number; repetitions: number } | null;
  due_at: string;
  correct_streak: number;
  lapses: number;
  first_seen_at: string;
  last_reviewed_at: string | null;
  mastered: boolean;
};
export const TIME_ZONE = "Asia/Tashkent";
export const INTERVAL_DAYS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 21 } as const;
const DAY = 86_400_000;
const OFFSET = 5 * 3_600_000;
export function tashkentDay(now: Date): string {
  return new Date(now.getTime() + OFFSET).toISOString().slice(0, 10);
}
export function dueAfterDays(now: Date, days: number): string {
  if (days === 0) return now.toISOString();
  const localMidnight = Date.parse(`${tashkentDay(now)}T00:00:00+05:00`);
  return new Date(localMidnight + days * DAY).toISOString();
}
export function initialState(now: Date): SrsState {
  return {
    box: 1,
    due_at: now.toISOString(),
    correct_streak: 0,
    lapses: 0,
    first_seen_at: now.toISOString(),
    last_reviewed_at: null,
    mastered: false,
  };
}
export function review(
  previous: SrsState | null,
  correct: boolean,
  now: Date,
): SrsState {
  const state = previous ?? initialState(now);
  const box = (correct ? Math.min(5, state.box + 1) : 1) as Box;
  const streak = correct ? state.correct_streak + 1 : 0;
  return {
    ...state,
    box,
    correct_streak: streak,
    lapses: state.lapses + (correct ? 0 : 1),
    due_at: dueAfterDays(now, INTERVAL_DAYS[box]),
    last_reviewed_at: now.toISOString(),
    mastered: box === 5 && streak >= 2,
  };
}
export function isLeech(state: SrsState): boolean {
  return state.lapses >= 5;
}
export function learningStatus(
  state: SrsState | undefined,
): "new" | "learning" | "reviewing" | "mastered" {
  return !state
    ? "new"
    : state.mastered
      ? "mastered"
      : state.box <= 2
        ? "learning"
        : "reviewing";
}
export function buildQueue<T extends { id: string }>(
  words: readonly T[],
  states: Readonly<Record<string, SrsState>>,
  now: Date,
  newLimit: number,
  reviewLimit = 100,
): T[] {
  const due = words
    .filter(
      (w) => states[w.id] && Date.parse(states[w.id].due_at) <= now.getTime(),
    )
    .sort(
      (a, b) =>
        Date.parse(states[a.id].due_at) - Date.parse(states[b.id].due_at) ||
        a.id.localeCompare(b.id),
    );
  const fresh = words.filter((w) => !states[w.id]);
  return [
    ...due.slice(0, Math.max(0, Math.min(100, reviewLimit))),
    ...fresh.slice(0, Math.max(0, Math.min(20, newLimit))),
  ];
}
