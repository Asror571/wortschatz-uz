export type StreakStatus =
  | "active_today"
  | "continued"
  | "frozen"
  | "streak_lost"
  | "started";

export interface StreakState {
  currentDays: number;
  longestDays: number;
  lastActiveDay: string | null; // YYYY-MM-DD in user's timezone
  freezesAvailable: number;
}

export interface StreakEvaluation {
  nextState: StreakState;
  status: StreakStatus;
  freezesConsumed: number;
}

/**
 * Formats a Date into YYYY-MM-DD in the user's IANA timezone
 * (defaults to Asia/Tashkent).
 */
export function dayKeyInTimezone(
  date: Date,
  timeZone = "Asia/Tashkent",
): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function daysBetween(dayA: string, dayB: string): number {
  const a = Date.parse(`${dayA}T00:00:00Z`);
  const b = Date.parse(`${dayB}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

/**
 * Updates streak state when the learner completes an activity on `now`.
 */
export function recordStreakActivity(
  state: StreakState,
  now: Date,
  timeZone = "Asia/Tashkent",
): StreakEvaluation {
  const today = dayKeyInTimezone(now, timeZone);

  if (!state.lastActiveDay) {
    const nextState: StreakState = {
      currentDays: 1,
      longestDays: Math.max(1, state.longestDays),
      lastActiveDay: today,
      freezesAvailable: state.freezesAvailable,
    };
    return { nextState, status: "started", freezesConsumed: 0 };
  }

  const gap = daysBetween(state.lastActiveDay, today);

  if (gap <= 0) {
    return {
      nextState: { ...state, lastActiveDay: state.lastActiveDay },
      status: "active_today",
      freezesConsumed: 0,
    };
  }

  if (gap === 1) {
    const nextCurrent = state.currentDays + 1;
    return {
      nextState: {
        currentDays: nextCurrent,
        longestDays: Math.max(state.longestDays, nextCurrent),
        lastActiveDay: today,
        freezesAvailable: state.freezesAvailable,
      },
      status: "continued",
      freezesConsumed: 0,
    };
  }

  const missedDays = gap - 1;
  if (state.freezesAvailable >= missedDays) {
    const nextCurrent = state.currentDays + 1;
    return {
      nextState: {
        currentDays: nextCurrent,
        longestDays: Math.max(state.longestDays, nextCurrent),
        lastActiveDay: today,
        freezesAvailable: state.freezesAvailable - missedDays,
      },
      status: "frozen",
      freezesConsumed: missedDays,
    };
  }

  // Gap exceeds available freezes -> streak lost, starts fresh at 1 today
  return {
    nextState: {
      currentDays: 1,
      longestDays: Math.max(state.longestDays, 1),
      lastActiveDay: today,
      freezesAvailable: state.freezesAvailable,
    },
    status: "streak_lost",
    freezesConsumed: 0,
  };
}

/**
 * Inspects whether a user's streak is already lost as of `now` (before any activity today).
 */
export function isStreakLostAsOf(
  state: StreakState,
  now: Date,
  timeZone = "Asia/Tashkent",
): boolean {
  if (!state.lastActiveDay || state.currentDays === 0) return false;
  const today = dayKeyInTimezone(now, timeZone);
  const gap = daysBetween(state.lastActiveDay, today);
  if (gap <= 1) return false;
  const missedDays = gap - 1;
  return missedDays > state.freezesAvailable;
}
