export interface GuestProgressSnapshot {
  xp: number;
  learnedWordIds: string[];
  streakDays: number;
  longestStreakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD (Asia/Tashkent)
  onboarding?: {
    goal: string;
    level: "A0" | "A1" | "A2" | "B1" | "B2" | "placement";
    dailyGoalMinutes: number;
    reminderTime: string | null;
  };
}

export interface MergedProgressResult {
  xp: number;
  learnedWordIds: string[];
  streakDays: number;
  longestStreakDays: number;
  lastActiveDate: string | null;
  addedWordCount: number;
}

const STORAGE_KEY = "lummeo_guest_progress_v1";

/**
 * Deterministic guest-to-account merge rule:
 * - XP: keep max(guest.xp, account.xp)
 * - Learned words: union of guest and account word IDs (deduplicated, order-stable)
 * - Streak: keep the streak associated with the latest lastActiveDate
 *   (if dates are equal or missing, keep max streak); longestStreak is always max.
 */
export function mergeGuestProgress(
  guest: GuestProgressSnapshot,
  account: GuestProgressSnapshot,
): MergedProgressResult {
  const xp = Math.max(Math.max(0, guest.xp), Math.max(0, account.xp));

  const accountSet = new Set(account.learnedWordIds);
  const mergedSet = new Set(account.learnedWordIds);
  let addedWordCount = 0;
  for (const id of guest.learnedWordIds) {
    if (!accountSet.has(id)) {
      addedWordCount += 1;
    }
    mergedSet.add(id);
  }

  const gDate = guest.lastActiveDate ?? "";
  const aDate = account.lastActiveDate ?? "";
  let streakDays: number;
  let lastActiveDate: string | null;

  if (gDate > aDate) {
    streakDays = Math.max(0, guest.streakDays);
    lastActiveDate = guest.lastActiveDate;
  } else if (aDate > gDate) {
    streakDays = Math.max(0, account.streakDays);
    lastActiveDate = account.lastActiveDate;
  } else {
    streakDays = Math.max(Math.max(0, guest.streakDays), Math.max(0, account.streakDays));
    lastActiveDate = guest.lastActiveDate ?? account.lastActiveDate ?? null;
  }

  const longestStreakDays = Math.max(
    streakDays,
    Math.max(0, guest.longestStreakDays),
    Math.max(0, account.longestStreakDays),
  );

  return {
    xp,
    learnedWordIds: Array.from(mergedSet),
    streakDays,
    longestStreakDays,
    lastActiveDate,
    addedWordCount,
  };
}

export function loadGuestSnapshot(): GuestProgressSnapshot {
  const empty: GuestProgressSnapshot = {
    xp: 0,
    learnedWordIds: [],
    streakDays: 0,
    longestStreakDays: 0,
    lastActiveDate: null,
  };
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<GuestProgressSnapshot>;
    return {
      xp: typeof parsed.xp === "number" ? parsed.xp : 0,
      learnedWordIds: Array.isArray(parsed.learnedWordIds)
        ? parsed.learnedWordIds.filter((v): v is string => typeof v === "string")
        : [],
      streakDays: typeof parsed.streakDays === "number" ? parsed.streakDays : 0,
      longestStreakDays:
        typeof parsed.longestStreakDays === "number"
          ? parsed.longestStreakDays
          : 0,
      lastActiveDate:
        typeof parsed.lastActiveDate === "string" ? parsed.lastActiveDate : null,
      onboarding: parsed.onboarding,
    };
  } catch {
    return empty;
  }
}

export function saveGuestSnapshot(snapshot: GuestProgressSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export function clearGuestSnapshot(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
