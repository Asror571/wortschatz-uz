export type ReviewRating = "again" | "hard" | "good" | "easy";

export interface FsrsCard {
  itemKey: string;
  german: string;
  uzbek: string;
  article?: "der" | "die" | "das";
  emoji?: string;
  sourceUnit?: string;
  stability: number; // days
  difficulty: number; // 1..10
  reps: number;
  lapses: number;
  dueAt: string; // ISO date
  lastReviewedAt?: string;
}

export interface A0ProgressState {
  completedLessons: Record<
    string,
    { scorePct: number; xpEarned: number; completedAt: string }
  >;
  finalCheckPassed: boolean;
  finalCheckBestPct: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  weekendFreezeUsed: boolean;
  dailyGoalMinutes: 5 | 10 | 20;
  todayMinutes: number;
  todayDate: string;
  reviewCards: Record<string, FsrsCard>;
}

const STORAGE_KEY = "lummeo_a0_progress_v1";

function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Pure FSRS-inspired next-interval calculation.
 * Keeps intervals gentle for A0 beginners while scheduling mastered items further out.
 */
export function scheduleFsrsCard(
  card: FsrsCard,
  rating: ReviewRating,
  now = new Date(),
): FsrsCard {
  const prevStability = Math.max(0.5, card.stability || 1);
  const prevDifficulty = Math.min(10, Math.max(1, card.difficulty || 5));

  let stability = prevStability;
  let difficulty = prevDifficulty;
  let reps = card.reps;
  let lapses = card.lapses;
  let intervalDays = 1;

  if (rating === "again") {
    lapses += 1;
    reps = 0;
    difficulty = Math.min(10, prevDifficulty + 1.2);
    stability = Math.max(0.5, prevStability * 0.45);
    intervalDays = 0.01; // ~15 minutes later / due today
  } else if (rating === "hard") {
    reps += 1;
    difficulty = Math.min(10, prevDifficulty + 0.4);
    stability = Math.max(1, prevStability * 1.25);
    intervalDays = Math.max(1, Math.round(stability));
  } else if (rating === "good") {
    reps += 1;
    difficulty = Math.max(1, prevDifficulty - 0.15);
    stability =
      reps === 1 ? 1.5 : prevStability * (2.1 - (difficulty - 1) * 0.08);
    intervalDays = Math.max(1, Math.round(stability));
  } else {
    // easy
    reps += 1;
    difficulty = Math.max(1, prevDifficulty - 0.6);
    stability =
      reps === 1 ? 4 : prevStability * (2.8 - (difficulty - 1) * 0.08);
    intervalDays = Math.max(2, Math.round(stability));
  }

  const due = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    ...card,
    stability: Number(stability.toFixed(2)),
    difficulty: Number(difficulty.toFixed(2)),
    reps,
    lapses,
    dueAt: due.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

/**
 * Updates streak with weekend freeze protection (Saturday/Sunday gap won't break streak).
 */
export function updateStreakWithWeekendFreeze(
  state: Pick<
    A0ProgressState,
    "streakDays" | "lastActiveDate" | "weekendFreezeUsed"
  >,
  now = new Date(),
): Pick<
  A0ProgressState,
  "streakDays" | "lastActiveDate" | "weekendFreezeUsed"
> {
  const today = todayKey(now);
  if (state.lastActiveDate === today) return state;

  if (!state.lastActiveDate) {
    return {
      streakDays: 1,
      lastActiveDate: today,
      weekendFreezeUsed: false,
    };
  }

  const prev = new Date(`${state.lastActiveDate}T00:00:00Z`);
  const curr = new Date(`${today}T00:00:00Z`);
  const diffDays = Math.round(
    (curr.getTime() - prev.getTime()) / (24 * 60 * 60 * 1000),
  );

  if (diffDays <= 1) {
    return {
      streakDays: state.streakDays + 1,
      lastActiveDate: today,
      weekendFreezeUsed: false,
    };
  }

  // Weekend freeze: if every missed day between prev and curr is Saturday (6) or Sunday (0)
  if (diffDays <= 3) {
    let allWeekend = true;
    for (let i = 1; i < diffDays; i++) {
      const missed = new Date(prev.getTime() + i * 24 * 60 * 60 * 1000);
      const day = missed.getUTCDay();
      if (day !== 0 && day !== 6) {
        allWeekend = false;
        break;
      }
    }
    if (allWeekend) {
      return {
        streakDays: state.streakDays + 1,
        lastActiveDate: today,
        weekendFreezeUsed: true,
      };
    }
  }

  return {
    streakDays: 1,
    lastActiveDate: today,
    weekendFreezeUsed: false,
  };
}

export function getDueReviewCards(
  cards: Record<string, FsrsCard>,
  limit = 10,
  now = new Date(),
): FsrsCard[] {
  const nowMs = now.getTime();
  return Object.values(cards)
    .filter((c) => new Date(c.dueAt).getTime() <= nowMs)
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
    .slice(0, limit);
}

export function createDefaultA0Progress(now = new Date()): A0ProgressState {
  return {
    completedLessons: {},
    finalCheckPassed: false,
    finalCheckBestPct: 0,
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    weekendFreezeUsed: false,
    dailyGoalMinutes: 10,
    todayMinutes: 0,
    todayDate: todayKey(now),
    reviewCards: {},
  };
}

export function loadA0Progress(): A0ProgressState {
  if (typeof window === "undefined") return createDefaultA0Progress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultA0Progress();
    const parsed = JSON.parse(raw) as Partial<A0ProgressState>;
    const base = createDefaultA0Progress();
    const today = todayKey();
    return {
      ...base,
      ...parsed,
      todayMinutes: parsed.todayDate === today ? (parsed.todayMinutes ?? 0) : 0,
      todayDate: today,
      completedLessons: parsed.completedLessons ?? {},
      reviewCards: parsed.reviewCards ?? {},
    };
  } catch {
    return createDefaultA0Progress();
  }
}

export function saveA0Progress(state: A0ProgressState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function enqueueReviewItems(
  state: A0ProgressState,
  items: Array<{
    itemKey: string;
    german: string;
    uzbek: string;
    article?: "der" | "die" | "das";
    emoji?: string;
    sourceUnit?: string;
  }>,
  now = new Date(),
): A0ProgressState {
  const nextCards = { ...state.reviewCards };
  for (const item of items) {
    if (!nextCards[item.itemKey]) {
      nextCards[item.itemKey] = {
        ...item,
        stability: 1,
        difficulty: 5,
        reps: 0,
        lapses: 0,
        dueAt: now.toISOString(),
      };
    }
  }
  return { ...state, reviewCards: nextCards };
}
