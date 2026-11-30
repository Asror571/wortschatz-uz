import type { Word, ExerciseMode } from "./schema";
import {
  checkTyping,
  normalizeAnswer,
  answerKey,
  type AnswerResult,
  type TypingMode,
} from "../typing/check";
export function german(word: Word): string {
  return word.article ? `${word.article} ${word.lemma}` : word.lemma;
}
export function cloze(word: Word): { before: string; after: string } | null {
  if (!word.example_de) return null;
  const target = german(word);
  const text = word.example_de;
  let index = text.indexOf(target);
  while (index >= 0) {
    const before = text.slice(0, index),
      after = text.slice(index + target.length);
    if (!/[\p{L}\p{N}]$/u.test(before) && !/^\p{L}/u.test(after))
      return { before, after };
    index = text.indexOf(target, index + 1);
  }
  return null;
}
export function options(
  word: Word,
  pool: readonly Word[],
  mode: ExerciseMode,
): string[] {
  const value = (w: Word) =>
    mode === "multiple_choice_de_uz" ? w.translation_uz : german(w);
  const target = value(word);
  // Stable selection is reproducible; option positions are shuffled per card by the UI.
  const key = (value: string) =>
    mode === "multiple_choice_de_uz"
      ? normalizeAnswer(value)
      : answerKey(value);
  const seen = new Set([key(target)]);
  const distractors: string[] = [];
  for (const candidate of pool) {
    if (candidate.id === word.id) continue;
    const label = value(candidate);
    const normalized = key(label);
    if (!seen.has(normalized)) {
      seen.add(normalized);
      distractors.push(label);
    }
  }
  return distractors.length >= 3 ? [target, ...distractors.slice(0, 3)] : [];
}
export function availableModes(
  word: Word,
  pool: readonly Word[],
  box: number,
): ExerciseMode[] {
  const available: ExerciseMode[] = ["flashcard", "typing", "scramble"];
  if (options(word, pool, "multiple_choice_de_uz").length === 4)
    available.push("multiple_choice_de_uz");
  if (options(word, pool, "multiple_choice_uz_de").length === 4)
    available.push("multiple_choice_uz_de");
  if (word.audio_word_url) available.push("listening");
  if (cloze(word)) available.push("cloze");
  if (matchingSet(word, pool).length === 6) available.push("matching");
  const preferred: ExerciseMode[] =
    box <= 2
      ? [
          "multiple_choice_de_uz",
          "multiple_choice_uz_de",
          "matching",
          "flashcard",
          "scramble",
        ]
      : box === 3
        ? ["typing", "listening"]
        : ["cloze", "typing", "listening"];
  return preferred.filter((m) => available.includes(m));
}
export function matchingSet(word: Word, pool: readonly Word[]): Word[] {
  const chosen = [word];
  const de = new Set([answerKey(german(word))]),
    uz = new Set([normalizeAnswer(word.translation_uz)]);
  for (const candidate of pool) {
    if (
      candidate.id !== word.id &&
      !de.has(answerKey(german(candidate))) &&
      !uz.has(normalizeAnswer(candidate.translation_uz))
    ) {
      chosen.push(candidate);
      de.add(answerKey(german(candidate)));
      uz.add(normalizeAnswer(candidate.translation_uz));
      if (chosen.length === 6) break;
    }
  }
  return chosen.length === 6 ? chosen : [];
}
export function supportsMode(
  word: Word,
  pool: readonly Word[],
  mode: ExerciseMode,
): boolean {
  if (mode === "cloze") return !!cloze(word);
  if (mode === "listening") return !!word.audio_word_url;
  if (mode === "matching") return matchingSet(word, pool).length === 6;
  if (mode.startsWith("multiple_choice"))
    return options(word, pool, mode).length === 4;
  return true;
}
export function evaluate(
  word: Word,
  mode: ExerciseMode,
  answer: string,
  typingMode: TypingMode,
): AnswerResult {
  if (mode === "flashcard" || mode === "matching") {
    const correct =
      mode === "flashcard"
        ? ["known", "hard", "good", "easy"].includes(answer)
        : answer === word.id;
    return {
      correct,
      score: correct ? 1 : 0,
      issues: [],
      expected: german(word),
    };
  }
  if (mode === "multiple_choice_de_uz") {
    const correct =
      normalizeAnswer(answer) === normalizeAnswer(word.translation_uz);
    return {
      correct,
      score: correct ? 1 : 0,
      issues: [],
      expected: word.translation_uz,
    };
  }
  return checkTyping(answer, word, typingMode);
}
export function shuffled<T>(
  items: readonly T[],
  random: () => number = Math.random,
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
