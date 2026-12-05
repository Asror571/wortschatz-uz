import {
  formatDayInTimezone,
  getFigmaStage,
  type SrsCardState,
} from "./leitner";

export interface DailyQueueResult {
  dueWords: SrsCardState[];
  newWords: SrsCardState[];
  queue: SrsCardState[];
  dueCount: number;
}

export interface ReviewCalendarDay {
  date: string; // YYYY-MM-DD in user timezone
  dueCount: number;
  isToday: boolean;
}

export interface StageSummary {
  organilyapti: number; // box 0-1
  organildi: number; // box 2
  unutilmaydi: number; // box 3
  mastered: number;
  difficult: number; // lapses >= 2
}

export function isCardDueOnDay(
  card: SrsCardState,
  now: Date,
  timeZone = "Asia/Tashkent",
): boolean {
  const today = formatDayInTimezone(now, timeZone);
  const dueDay = formatDayInTimezone(new Date(card.dueAt), timeZone);
  return dueDay <= today;
}

/**
 * Builds the daily review queue:
 * 1. Due reviewed cards first (oldest dueAt first, then lowest box)
 * 2. New cards (box === 0 && reviewCount === 0) up to dailyGoal
 */
export function buildDailyReviewQueue(
  cards: SrsCardState[],
  now: Date,
  dailyGoal = 10,
  timeZone = "Asia/Tashkent",
): DailyQueueResult {
  const dueWords: SrsCardState[] = [];
  const newWords: SrsCardState[] = [];

  for (const card of cards) {
    if (card.mastered) continue;
    if (card.box === 0 && card.reviewCount === 0) {
      newWords.push(card);
    } else if (isCardDueOnDay(card, now, timeZone)) {
      dueWords.push(card);
    }
  }

  dueWords.sort((a, b) => {
    const diff = Date.parse(a.dueAt) - Date.parse(b.dueAt);
    if (diff !== 0) return diff;
    return a.box - b.box;
  });

  const remainingSlots = Math.max(0, dailyGoal - dueWords.length);
  const selectedNew = newWords.slice(0, remainingSlots);
  const queue = [...dueWords, ...selectedNew];

  return {
    dueWords,
    newWords: selectedNew,
    queue,
    dueCount: dueWords.length,
  };
}

export function getDueCount(
  cards: SrsCardState[],
  now: Date,
  timeZone = "Asia/Tashkent",
): number {
  return buildDailyReviewQueue(cards, now, 0, timeZone).dueCount;
}

export function buildReviewCalendar(
  cards: SrsCardState[],
  now: Date,
  daysAhead = 7,
  timeZone = "Asia/Tashkent",
): ReviewCalendarDay[] {
  const todayStr = formatDayInTimezone(now, timeZone);
  const countsByDay = new Map<string, number>();

  for (const card of cards) {
    if (card.mastered) continue;
    const dueDay = formatDayInTimezone(new Date(card.dueAt), timeZone);
    const bucket = dueDay < todayStr ? todayStr : dueDay;
    countsByDay.set(bucket, (countsByDay.get(bucket) ?? 0) + 1);
  }

  const out: ReviewCalendarDay[] = [];
  for (let offset = 0; offset < daysAhead; offset++) {
    const d = new Date(now.getTime() + offset * 86_400_000);
    const key = formatDayInTimezone(d, timeZone);
    out.push({
      date: key,
      dueCount: countsByDay.get(key) ?? 0,
      isToday: offset === 0,
    });
  }
  return out;
}

export function getStageSummary(cards: SrsCardState[]): StageSummary {
  const summary: StageSummary = {
    organilyapti: 0,
    organildi: 0,
    unutilmaydi: 0,
    mastered: 0,
    difficult: 0,
  };
  for (const card of cards) {
    const stage = getFigmaStage(card.box);
    summary[stage] += 1;
    if (card.mastered) summary.mastered += 1;
    if (card.lapses >= 2) summary.difficult += 1;
  }
  return summary;
}
