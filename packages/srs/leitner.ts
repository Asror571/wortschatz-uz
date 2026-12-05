export type LeitnerBox = 0 | 1 | 2 | 3;

export type FigmaSrsStage = "organilyapti" | "organildi" | "unutilmaydi";

export interface SrsCardState {
  wordId: string;
  box: LeitnerBox;
  ease: number; // default 2.5, clamped [1.3, 3.0]
  consecutiveBox3: number; // 3 consecutive correct at box 3 -> mastered
  mastered: boolean;
  lapses: number;
  reviewCount: number;
  dueAt: string; // ISO timestamp
  lastReviewedAt: string | null;
}

export interface ReviewOutcome {
  nextCard: SrsCardState;
  intervalDays: number;
  stage: FigmaSrsStage;
  justMastered: boolean;
}

const MS_PER_DAY = 86_400_000;

export function getFigmaStage(box: LeitnerBox): FigmaSrsStage {
  if (box <= 1) return "organilyapti";
  if (box === 2) return "organildi";
  return "unutilmaydi";
}

export function getFigmaStageLabel(stage: FigmaSrsStage): string {
  if (stage === "organilyapti") return "O‘rganilyapti";
  if (stage === "organildi") return "O‘rganildi";
  return "Unutilmaydi";
}

export function clampEase(ease: number): number {
  return Math.round(Math.max(1.3, Math.min(3.0, ease)) * 100) / 100;
}

export function createNewSrsCard(wordId: string, now: Date): SrsCardState {
  return {
    wordId,
    box: 0,
    ease: 2.5,
    consecutiveBox3: 0,
    mastered: false,
    lapses: 0,
    reviewCount: 0,
    dueAt: now.toISOString(),
    lastReviewedAt: null,
  };
}

/**
 * Leitner intervals per spec:
 * - box 0: same day (0 days)
 * - box 1: 1 day
 * - box 2: 3-4 days (3 when ease <= 2.3, 4 when ease > 2.3)
 * - box 3: 7-14 days growing with ease & box3 streak
 */
export function computeIntervalDays(
  box: LeitnerBox,
  ease: number,
  consecutiveBox3 = 0,
): number {
  if (box === 0) return 0;
  if (box === 1) return 1;
  if (box === 2) return ease > 2.3 ? 4 : 3;
  // box 3: 7..14 days growing with ease and streak
  const base = 7 + Math.round((ease - 1.3) * 3) + Math.min(2, consecutiveBox3) * 2;
  return Math.max(7, Math.min(14, base));
}

export function formatDayInTimezone(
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

/**
 * Applies a review answer (correct or wrong) to a Leitner SRS card.
 * - Correct: moves up 1 box (max 3); at box 3 increments consecutiveBox3;
 *   3 consecutive correct at box 3 -> mastered = true.
 * - Wrong: drops to box 1, resets consecutiveBox3 = 0, mastered = false, lapses += 1.
 */
export function reviewSrsCard(
  card: SrsCardState,
  correct: boolean,
  now: Date,
): ReviewOutcome {
  if (correct) {
    const nextEase = clampEase(card.ease + 0.1);
    let nextBox: LeitnerBox;
    let nextConsecutiveBox3 = card.consecutiveBox3;

    if (card.box < 3) {
      nextBox = (card.box + 1) as LeitnerBox;
      nextConsecutiveBox3 = 0;
    } else {
      nextBox = 3;
      nextConsecutiveBox3 = card.consecutiveBox3 + 1;
    }

    const mastered = card.mastered || nextConsecutiveBox3 >= 3;
    const justMastered = !card.mastered && mastered;
    const intervalDays = computeIntervalDays(
      nextBox,
      nextEase,
      nextConsecutiveBox3,
    );
    const dueAt = new Date(now.getTime() + intervalDays * MS_PER_DAY).toISOString();

    const nextCard: SrsCardState = {
      ...card,
      box: nextBox,
      ease: nextEase,
      consecutiveBox3: nextConsecutiveBox3,
      mastered,
      reviewCount: card.reviewCount + 1,
      dueAt,
      lastReviewedAt: now.toISOString(),
    };

    return {
      nextCard,
      intervalDays,
      stage: getFigmaStage(nextBox),
      justMastered,
    };
  }

  // Wrong answer -> down to box 1
  const nextEase = clampEase(card.ease - 0.25);
  const nextBox: LeitnerBox = 1;
  const intervalDays = computeIntervalDays(nextBox, nextEase, 0);
  const dueAt = new Date(now.getTime() + intervalDays * MS_PER_DAY).toISOString();

  const nextCard: SrsCardState = {
    ...card,
    box: nextBox,
    ease: nextEase,
    consecutiveBox3: 0,
    mastered: false,
    lapses: card.lapses + 1,
    reviewCount: card.reviewCount + 1,
    dueAt,
    lastReviewedAt: now.toISOString(),
  };

  return {
    nextCard,
    intervalDays,
    stage: getFigmaStage(nextBox),
    justMastered: false,
  };
}
