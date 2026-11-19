import type { ExerciseMode, Word } from "./schema";
import { supportsMode } from "./exercises";
/** Recognition first; productive recall as the word becomes familiar. No audio dependency. */
export function guidedMode(
  word: Word,
  pool: readonly Word[],
  box: number,
  retry: boolean,
  position = 0,
): ExerciseMode {
  if (retry || box >= 3) return "typing";
  const mixed: readonly ExerciseMode[] = [
    "multiple_choice_de_uz",
    "multiple_choice_uz_de",
    "typing",
  ];
  const preferred =
    box <= 1
      ? mixed[Math.max(0, Math.floor(position)) % mixed.length]
      : "multiple_choice_uz_de";
  return supportsMode(word, pool, preferred) ? preferred : "typing";
}
/** One graded retrieval per word per session. Repairs never promote a box or earn XP. */
export function firstAttempts<T extends { word: { id: string } }>(
  attempts: readonly T[],
): T[] {
  const seen = new Set<string>();
  return attempts.filter((attempt) => {
    if (seen.has(attempt.word.id)) return false;
    seen.add(attempt.word.id);
    return true;
  });
}

/** Leave two other retrievals between a mistake and its ungraded repair where possible. */
export function spacedRepair<T>(
  remaining: readonly T[],
  word: T,
  gap = 2,
): T[] {
  const next = [...remaining];
  next.splice(Math.min(next.length, Math.max(0, gap)), 0, word);
  return next;
}
