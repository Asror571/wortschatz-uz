import { describe, expect, it } from "vitest";
import { lessonMistakeWords } from "../lib/games/mistake-words";
import {
  toggleSavedSearchWord,
  updateSavedWordMeta,
} from "../lib/search/saved-words-store";
import { practiceWords } from "../lib/games/core";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
}

function withWindow(run: () => void) {
  const ls = createMemoryStorage();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window: unknown }).window = {
    localStorage: ls,
    dispatchEvent: () => true,
  };
  try {
    run();
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
}

describe("lessonMistakeWords", () => {
  it("turns a roadmap-lesson mistake saved to My Words into a playable mistake_recall word", () => {
    withWindow(() => {
      toggleSavedSearchWord({
        id: "a0-g1-brot",
        lemma: "Brot",
        article: "das",
        pos: "noun",
        cefr: "A0",
        translationUz: "non",
      });
      const { words, lapses } = lessonMistakeWords();
      expect(words).toHaveLength(1);
      expect(words[0].lemma).toBe("Brot");
      expect(lapses["a0-g1-brot"].lapses).toBeGreaterThan(0);
      expect(practiceWords("mistake_recall", words, lapses)).toHaveLength(1);
    });
  });

  it("excludes words already marked mastered, so a cleared mistake doesn't keep reappearing", () => {
    withWindow(() => {
      toggleSavedSearchWord({
        id: "a1-g2-apfel",
        lemma: "Apfel",
        article: "der",
        pos: "noun",
        cefr: "A1",
        translationUz: "olma",
      });
      updateSavedWordMeta("a1-g2-apfel", { mastered: true });
      const { words } = lessonMistakeWords();
      expect(words).toHaveLength(0);
    });
  });

  it('normalizes an unrecognized part of speech to "other" instead of producing an invalid Word', () => {
    withWindow(() => {
      toggleSavedSearchWord({
        id: "essay-gehen",
        lemma: "gehen",
        pos: "Fe'l",
        cefr: "A1",
        translationUz: "bormoq",
      });
      const { words } = lessonMistakeWords();
      expect(words[0].pos).toBe("other");
    });
  });
});
