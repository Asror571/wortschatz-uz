"use client";

import {
  createClientEventId,
  isLessonPassed,
  type GamificationEvent,
} from "@/packages/gamification";

export interface LessonProgressRecord {
  lessonId: string;
  bestScore: number;
  stars: 0 | 1 | 2 | 3;
  attempts: number;
  completedAt: string | null;
}

export interface AutosavedSession {
  lessonId: string;
  activityIndex: number;
  correctCount: number;
  totalAnswered: number;
  wrongWordIds: string[];
  startedAtMs: number;
  updatedAt: string;
}

const PROGRESS_KEY = "lummeo_roadmap_progress_v1";
const DOWNLOADED_KEY = "lummeo_downloaded_lessons_v1";
const PENDING_EVENTS_KEY = "lummeo_pending_lesson_events_v1";
const AUTOSAVE_KEY = "lummeo_lesson_autosave_v1";
const SCROLL_KEY = "lummeo_roadmap_scroll_v1";

export function loadRoadmapProgress(): Record<string, LessonProgressRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LessonProgressRecord>) : {};
  } catch {
    return {};
  }
}

export function saveLessonCompletionLocal(
  lessonId: string,
  score: number,
  stars: 0 | 1 | 2 | 3,
  xpEarned: number,
): {
  record: LessonProgressRecord;
  event: GamificationEvent;
  savedOk: boolean;
} {
  const all = loadRoadmapProgress();
  const prev = all[lessonId];
  const record: LessonProgressRecord = {
    lessonId,
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    stars: Math.max(prev?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
    attempts: (prev?.attempts ?? 0) + 1,
    completedAt: isLessonPassed(score)
      ? new Date().toISOString()
      : (prev?.completedAt ?? null),
  };
  all[lessonId] = record;

  const event: GamificationEvent = {
    clientEventId: createClientEventId("lesson"),
    lessonId,
    xpEarned,
    stars,
    score,
    createdAt: new Date().toISOString(),
  };

  let savedOk = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
      const pending = loadPendingEvents();
      pending.push(event);
      window.localStorage.setItem(PENDING_EVENTS_KEY, JSON.stringify(pending));
    } catch {
      savedOk = false;
    }
  }
  return { record, event, savedOk };
}

export function loadPendingEvents(): GamificationEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PENDING_EVENTS_KEY);
    return raw ? (JSON.parse(raw) as GamificationEvent[]) : [];
  } catch {
    return [];
  }
}

export async function flushPendingLessonEvents(meta?: {
  level?: string;
  platform?: "web" | "telegram_mini_app";
}): Promise<number> {
  if (typeof window === "undefined" || !navigator.onLine) return 0;
  const pending = loadPendingEvents();
  if (pending.length === 0) return 0;

  const remaining: GamificationEvent[] = [];
  let syncedCount = 0;

  for (const ev of pending) {
    try {
      const res = await fetch("/api/lesson/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...ev,
          attemptId: ev.clientEventId,
          ...(meta?.level ? { level: meta.level } : {}),
          ...(meta?.platform ? { platform: meta.platform } : {}),
        }),
      });
      if (res.ok) {
        syncedCount += 1;
      } else {
        remaining.push(ev);
      }
    } catch {
      remaining.push(ev);
    }
  }

  try {
    window.localStorage.setItem(PENDING_EVENTS_KEY, JSON.stringify(remaining));
  } catch {
    // ignore
  }
  return syncedCount;
}

/**
 * Pulls server-side roadmap progress for the current (authenticated) user and
 * merges it into localStorage so progress carries across devices/browsers.
 * /roadmap is login-gated, so any caller here is assumed authenticated;
 * the endpoint itself still checks the session and no-ops for guests.
 */
export async function syncRoadmapProgressFromServer(): Promise<
  Record<string, LessonProgressRecord>
> {
  const local = loadRoadmapProgress();
  if (typeof window === "undefined" || !navigator.onLine) return local;

  try {
    const res = await fetch("/api/lesson/progress", { method: "GET" });
    if (!res.ok) return local;
    const body = (await res.json()) as {
      ok: boolean;
      progress?: Record<string, LessonProgressRecord>;
    };
    const remote = body.progress ?? {};

    const merged: Record<string, LessonProgressRecord> = { ...local };
    for (const [lessonId, remoteRecord] of Object.entries(remote)) {
      const localRecord = merged[lessonId];
      merged[lessonId] = {
        lessonId,
        bestScore: Math.max(
          localRecord?.bestScore ?? 0,
          remoteRecord.bestScore,
        ),
        stars: Math.max(localRecord?.stars ?? 0, remoteRecord.stars) as
          0 | 1 | 2 | 3,
        attempts: Math.max(localRecord?.attempts ?? 0, remoteRecord.attempts),
        completedAt: localRecord?.completedAt ?? remoteRecord.completedAt,
      };
    }

    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return local;
  }
}

export function loadDownloadedLessonIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DOWNLOADED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleDownloadedLesson(lessonId: string): string[] {
  const existing = loadDownloadedLessonIds();
  const next = existing.includes(lessonId)
    ? existing.filter((id) => id !== lessonId)
    : [...existing, lessonId];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DOWNLOADED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function loadAutosavedSession(
  lessonId: string,
): AutosavedSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${AUTOSAVE_KEY}:${lessonId}`);
    return raw ? (JSON.parse(raw) as AutosavedSession) : null;
  } catch {
    return null;
  }
}

export function saveAutosavedSession(session: AutosavedSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${AUTOSAVE_KEY}:${session.lessonId}`,
      JSON.stringify(session),
    );
  } catch {
    // ignore
  }
}

export function clearAutosavedSession(lessonId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(`${AUTOSAVE_KEY}:${lessonId}`);
  } catch {
    // ignore
  }
}

export function saveRoadmapScroll(y: number): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SCROLL_KEY, String(Math.round(y)));
  } catch {
    // ignore
  }
}

export function loadRoadmapScroll(): number {
  if (typeof window === "undefined") return 0;
  try {
    const v = Number(window.sessionStorage.getItem(SCROLL_KEY) ?? "0");
    return Number.isFinite(v) ? v : 0;
  } catch {
    return 0;
  }
}
