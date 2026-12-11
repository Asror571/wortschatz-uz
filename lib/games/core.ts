import type { Word } from "../learning/schema";
import { answerKey } from "../typing/check";
import { german, shuffled } from "../learning/exercises";
import { visualFor } from "../learning/visuals";
export const practiceModes = [
  "picture_choice",
  "picture_recall",
  "memory_pairs",
  "word_builder",
  "mistake_recall",
  "car_race",
] as const;
export type PracticeMode = (typeof practiceModes)[number];
export type PairCard = { id: string; wordId: string; face: "picture" | "word" };
export function practiceWords(
  mode: PracticeMode,
  words: readonly Word[],
  lapses: Readonly<Record<string, { lapses: number }>>,
  limit = 5,
): Word[] {
  const seen = new Set<string>();
  return words
    .filter((w) => {
      if (mode === "mistake_recall" && !(lapses[w.id]?.lapses > 0))
        return false;
      if (
        ["picture_choice", "picture_recall", "memory_pairs"].includes(mode) &&
        !visualFor(w)
      )
        return false;
      if (mode === "word_builder" && Array.from(german(w)).length > 30)
        return false;
      const key = answerKey(german(w));
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, mode === "memory_pairs" ? 4 : limit);
}
export function pairDeck(
  words: readonly Word[],
  random: () => number = Math.random,
): PairCard[] {
  return shuffled(
    words.flatMap((w) =>
      (["picture", "word"] as const).map((face) => ({
        id: `${w.id}:${face}`,
        wordId: w.id,
        face,
      })),
    ),
    random,
  );
}
export function isPair(a: PairCard, b: PairCard): boolean {
  return a.id !== b.id && a.wordId === b.wordId && a.face !== b.face;
}

/** One answer and one distinct illustration per choice, even across source duplicates. */
export function pictureOptions(
  word: Word,
  pool: readonly Word[],
  random: () => number = Math.random,
): Word[] {
  const asset = visualFor(word);
  if (!asset) return [];
  const answers = new Set([answerKey(german(word))]);
  const images = new Set([asset]);
  const distractors = shuffled(pool, random)
    .filter((candidate) => {
      const image = visualFor(candidate),
        answer = answerKey(german(candidate));
      if (!image || images.has(image) || answers.has(answer)) return false;
      images.add(image);
      answers.add(answer);
      return true;
    })
    .slice(0, 3);
  return distractors.length === 3
    ? shuffled([word, ...distractors], random)
    : [];
}

/** Text-only multiple-choice options for car_race: no picture required, just distinct German forms. */
export function wordOptions(
  word: Word,
  pool: readonly Word[],
  random: () => number = Math.random,
): Word[] {
  const answers = new Set([answerKey(german(word))]);
  const distractors = shuffled(pool, random)
    .filter((candidate) => {
      const answer = answerKey(german(candidate));
      if (candidate.id === word.id || answers.has(answer)) return false;
      answers.add(answer);
      return true;
    })
    .slice(0, 3);
  return distractors.length === 3
    ? shuffled([word, ...distractors], random)
    : [];
}
