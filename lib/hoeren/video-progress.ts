export interface VideoTrackProgress {
  watched: boolean;
  practicedLines: number[];
  quizBestPct: number | null;
  quizAttempts: number;
  completedAt: string | null;
  updatedAt: string;
}

export type VideoProgressMap = Record<string, VideoTrackProgress>;

const VIDEO_PROGRESS_KEY = "lummeo_video_progress_v1";

function createEmptyTrackProgress(nowIso: string): VideoTrackProgress {
  return {
    watched: false,
    practicedLines: [],
    quizBestPct: null,
    quizAttempts: 0,
    completedAt: null,
    updatedAt: nowIso,
  };
}

export function loadVideoProgress(): VideoProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(VIDEO_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as VideoProgressMap;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

export function saveVideoProgress(map: VideoProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VIDEO_PROGRESS_KEY, JSON.stringify(map));
    window.dispatchEvent(new Event("lummeo:video-progress-updated"));
  } catch {
    // ignore storage quota errors
  }
}

export function isVideoLessonCompleted(
  entry: VideoTrackProgress | undefined,
  totalLines = 0,
): boolean {
  if (!entry) return false;
  if (entry.completedAt) return true;
  if (entry.quizBestPct !== null && entry.quizBestPct >= 60) return true;
  if (totalLines > 0 && entry.practicedLines.length >= totalLines) return true;
  return false;
}

export function markVideoWatched(trackId: string): VideoProgressMap {
  const prev = loadVideoProgress();
  const nowIso = new Date().toISOString();
  const current = prev[trackId] ?? createEmptyTrackProgress(nowIso);
  if (current.watched) return prev;
  const next: VideoProgressMap = {
    ...prev,
    [trackId]: {
      ...current,
      watched: true,
      updatedAt: nowIso,
    },
  };
  saveVideoProgress(next);
  return next;
}

export function recordVideoLinePracticed(
  trackId: string,
  lineIdx: number,
  totalLines: number,
): VideoProgressMap {
  const prev = loadVideoProgress();
  const nowIso = new Date().toISOString();
  const current = prev[trackId] ?? createEmptyTrackProgress(nowIso);
  const lines = current.practicedLines.includes(lineIdx)
    ? current.practicedLines
    : [...current.practicedLines, lineIdx].sort((a, b) => a - b);

  const allLinesDone = totalLines > 0 && lines.length >= totalLines;
  const nextEntry: VideoTrackProgress = {
    ...current,
    practicedLines: lines,
    completedAt:
      current.completedAt ?? (allLinesDone ? nowIso : null),
    updatedAt: nowIso,
  };
  const next: VideoProgressMap = { ...prev, [trackId]: nextEntry };
  saveVideoProgress(next);
  return next;
}

export function recordVideoQuizResult(
  trackId: string,
  pct: number,
): VideoProgressMap {
  const prev = loadVideoProgress();
  const nowIso = new Date().toISOString();
  const current = prev[trackId] ?? createEmptyTrackProgress(nowIso);
  const best =
    current.quizBestPct === null ? pct : Math.max(current.quizBestPct, pct);
  const nextEntry: VideoTrackProgress = {
    ...current,
    quizBestPct: best,
    quizAttempts: current.quizAttempts + 1,
    completedAt: current.completedAt ?? (best >= 60 ? nowIso : null),
    updatedAt: nowIso,
  };
  const next: VideoProgressMap = { ...prev, [trackId]: nextEntry };
  saveVideoProgress(next);
  return next;
}

export function computeVideoLibraryStats(
  tracks: { id: string; lines?: { de: string; uz: string }[] }[],
  progress: VideoProgressMap,
): {
  completedCount: number;
  totalCount: number;
  completionPct: number;
  practicedLinesTotal: number;
  watchedCount: number;
} {
  let completedCount = 0;
  let practicedLinesTotal = 0;
  let watchedCount = 0;

  for (const t of tracks) {
    const entry = progress[t.id];
    if (!entry) continue;
    if (entry.watched) watchedCount += 1;
    practicedLinesTotal += entry.practicedLines.length;
    if (isVideoLessonCompleted(entry, t.lines?.length ?? 0)) {
      completedCount += 1;
    }
  }

  const totalCount = tracks.length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return {
    completedCount,
    totalCount,
    completionPct,
    practicedLinesTotal,
    watchedCount,
  };
}
