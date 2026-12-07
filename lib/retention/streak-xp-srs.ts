import { tashkentDay } from "@/lib/srs";
import {
  loadSavedSearchWords,
  toggleSavedSearchWord,
} from "@/lib/search/saved-words-store";
import {
  applySrsReviewLocal,
  ensureSrsCardsForSavedWords,
} from "@/lib/my-words/groups-store";
import { buildDailyReviewQueue } from "@/packages/srs";

const RETENTION_KEY = "lummeo_retention_v1";

export interface RetentionState {
  activeDays: string[];
  streak: number;
  freezes: number;
  totalXp: number;
  todayDate: string;
  todayXp: number;
  todayLessons: number;
  lastFreezeUsedOn: string | null;
}

export function getTashkentToday(now: Date = new Date()): string {
  return tashkentDay(now);
}

function daysBetween(dayA: string, dayB: string): number {
  const a = Date.parse(`${dayA}T00:00:00Z`);
  const b = Date.parse(`${dayB}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86_400_000);
}

export function defaultRetentionState(today: string): RetentionState {
  return {
    activeDays: [],
    streak: 0,
    freezes: 1,
    totalXp: 0,
    todayDate: today,
    todayXp: 0,
    todayLessons: 0,
    lastFreezeUsedOn: null,
  };
}

/**
 * Pure, deterministic state transition for Streak (with automatic 1-day freeze protection) + XP.
 */
export function computeUpdatedRetention(
  prev: RetentionState,
  xpEarned: number,
  todayKey: string,
  lessonIncrement = 1,
): RetentionState {
  const safeXp = Math.max(0, Math.round(xpEarned));
  const lastDay = prev.activeDays[prev.activeDays.length - 1] ?? null;

  let nextStreak = prev.streak;
  let nextFreezes = prev.freezes;
  let nextFreezeUsed = prev.lastFreezeUsedOn;
  const nextDays = prev.activeDays.includes(todayKey)
    ? [...prev.activeDays]
    : [...prev.activeDays, todayKey].slice(-90);

  if (!lastDay) {
    nextStreak = 1;
  } else if (lastDay === todayKey) {
    nextStreak = Math.max(1, prev.streak);
  } else {
    const gap = daysBetween(lastDay, todayKey);
    if (gap === 1) {
      nextStreak = prev.streak + 1;
    } else if (gap === 2 && prev.freezes > 0) {
      // Missed 1 day -> consume 1 streak freeze and preserve streak!
      nextFreezes = prev.freezes - 1;
      nextStreak = prev.streak + 1;
      nextFreezeUsed = todayKey;
    } else if (gap > 1) {
      nextStreak = 1;
    }
  }

  const sameDay = prev.todayDate === todayKey;
  return {
    activeDays: nextDays,
    streak: nextStreak,
    freezes: nextFreezes,
    totalXp: prev.totalXp + safeXp,
    todayDate: todayKey,
    todayXp: (sameDay ? prev.todayXp : 0) + safeXp,
    todayLessons: (sameDay ? prev.todayLessons : 0) + lessonIncrement,
    lastFreezeUsedOn: nextFreezeUsed,
  };
}

export function loadRetentionSnapshot(now: Date = new Date()): RetentionState {
  const today = getTashkentToday(now);
  const fallback = defaultRetentionState(today);
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(RETENTION_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<RetentionState>;
    const activeDays = Array.isArray(parsed.activeDays) ? parsed.activeDays : [];
    const lastDay = activeDays[activeDays.length - 1] ?? null;
    const gap = lastDay ? daysBetween(lastDay, today) : 0;
    const rawStreak = Number(parsed.streak ?? 0);
    const freezes = Number(parsed.freezes ?? 1);
    const streakStillValid =
      lastDay === today || gap === 1 || (gap === 2 && freezes > 0);
    const sameDay = parsed.todayDate === today;

    return {
      activeDays,
      streak: streakStillValid ? rawStreak : 0,
      freezes,
      totalXp: Number(parsed.totalXp ?? 0),
      todayDate: today,
      todayXp: sameDay ? Number(parsed.todayXp ?? 0) : 0,
      todayLessons: sameDay ? Number(parsed.todayLessons ?? 0) : 0,
      lastFreezeUsedOn: parsed.lastFreezeUsedOn ?? null,
    };
  } catch {
    return fallback;
  }
}

export function recordLearningActivity(options: {
  xpEarned: number;
  lessonIncrement?: number;
  now?: Date;
  type?:
    | "new_word"
    | "review_correct"
    | "test_answer"
    | "test_complete"
    | "test_perfect"
    | "daily_goal"
    | "streak_7";
  sourceType?: string;
  sourceId?: string;
  syncRemote?: boolean;
}): RetentionState {
  const nowDate = options.now ?? new Date();
  const today = getTashkentToday(nowDate);
  const prev = loadRetentionSnapshot(nowDate);
  const next = computeUpdatedRetention(
    prev,
    options.xpEarned,
    today,
    options.lessonIncrement ?? 1,
  );
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RETENTION_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("lummeo:retention-updated"));
    } catch {
      // ignore storage errors
    }

    const safeAmount = Math.min(100, Math.max(0, Math.round(options.xpEarned)));
    if (
      options.syncRemote !== false &&
      safeAmount > 0 &&
      typeof window.fetch === "function"
    ) {
      const sourceType = options.sourceType ?? "learning_activity";
      const sourceId =
        options.sourceId ??
        `${sourceType}:${today}:${nowDate.getTime()}:${Math.random().toString(36).slice(2, 7)}`;
      void window
        .fetch("/api/xp", {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: options.type ?? "test_complete",
            sourceType,
            sourceId,
            amount: safeAmount,
          }),
        })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as {
            totalXp?: number;
            streak?: { currentDays?: number; freezeCount?: number };
          };
          const current = loadRetentionSnapshot();
          const merged: RetentionState = {
            ...current,
            totalXp: Math.max(current.totalXp, Number(data.totalXp ?? 0)),
            streak: Math.max(
              current.streak,
              Number(data.streak?.currentDays ?? 0),
            ),
            freezes:
              typeof data.streak?.freezeCount === "number"
                ? data.streak.freezeCount
                : current.freezes,
          };
          window.localStorage.setItem(RETENTION_KEY, JSON.stringify(merged));
          window.dispatchEvent(new Event("lummeo:retention-updated"));
        })
        .catch(() => {
          // Offline / guest fallback keeps local retention state
        });
    }
  }
  return next;
}

/**
 * Automatically drops missed words from any lesson into the learner's SRS review queue.
 */
export function enqueueWrongWordsForSrs(
  missedWords: Array<{
    id: string;
    lemma: string;
    article?: "der" | "die" | "das" | null;
    pos?: string;
    level?: string;
    translationUz: string;
  }>,
) {
  if (typeof window === "undefined" || missedWords.length === 0) return;
  const existing = loadSavedSearchWords();
  for (const w of missedWords) {
    const alreadySaved = existing.some(
      (s) => s.id === w.id || s.lemma.toLowerCase() === w.lemma.toLowerCase(),
    );
    if (!alreadySaved) {
      toggleSavedSearchWord({
        id: w.id,
        lemma: w.lemma,
        article: w.article ?? null,
        pos: w.pos ?? "So‘z",
        cefr: w.level ?? "A1",
        translationUz: w.translationUz,
      });
    }
    applySrsReviewLocal(w.id, false);
  }
  window.dispatchEvent(new Event("lummeo:saved-words-updated"));
}

/**
 * Returns the real count of SRS words currently due for review.
 */
export function getLocalSrsDueCount(): number {
  if (typeof window === "undefined") return 0;
  const saved = loadSavedSearchWords();
  if (saved.length === 0) return 0;
  const srsMap = ensureSrsCardsForSavedWords(saved);
  return buildDailyReviewQueue(Object.values(srsMap), new Date(), 50).dueCount;
}
