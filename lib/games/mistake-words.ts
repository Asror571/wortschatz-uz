import type { Word } from "../learning/schema";
import { loadSavedSearchWords } from "../search/saved-words-store";

const VALID_POS: ReadonlySet<Word["pos"]> = new Set([
  "noun",
  "verb",
  "adj",
  "adv",
  "phrase",
  "other",
]);

function toPos(pos: string): Word["pos"] {
  return VALID_POS.has(pos as Word["pos"]) ? (pos as Word["pos"]) : "other";
}

/**
 * Roadmap-lesson mistakes land in the "My Words" store (saved-words-store),
 * not in the dictionary-flashcard catalog that normally feeds /games. Without
 * this, "Xatolarni takrorlash" (mistake_recall) is always empty for a learner
 * who only does roadmap lessons. Builds synthetic Word entries from any
 * not-yet-mastered saved word, plus a matching lapses map so the existing
 * practiceWords() filter picks them up.
 */
export function lessonMistakeWords(): {
  words: Word[];
  lapses: Record<string, { lapses: number }>;
} {
  const weak = loadSavedSearchWords().filter((w) => !w.mastered);
  const words: Word[] = weak.map((w) => ({
    id: w.id,
    lemma: w.lemma,
    source: "lesson",
    level: w.cefr,
    plural_notation: false,
    article: w.article ?? null,
    pos: toPos(w.pos),
    plural: null,
    translation_uz: w.translationUz,
    example_de: null,
    example_uz: null,
    image_url: null,
    visual_note_uz: null,
    audio_word_url: null,
    audio_example_url: null,
    lektion: null,
    source_url: null,
    source_revision: null,
    source_license: null,
    separable: false,
    sg_only: false,
    pl_only: false,
    verb_forms: null,
  }));
  const lapses = Object.fromEntries(words.map((w) => [w.id, { lapses: 1 }]));
  return { words, lapses };
}
