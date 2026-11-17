import { describe, it, expect } from "vitest";
import {
  practiceWords,
  pairDeck,
  isPair,
  pictureOptions,
} from "../lib/games/core";
import { visualFor } from "../lib/learning/visuals";
import { wordSchema } from "../lib/learning/schema";
import supplemental from "../content/supplemental/wiktionary-de-uz.json";
const words = supplemental.words.map((w) =>
  wordSchema.parse({
    ...w,
    example_de: null,
    example_uz: null,
    audio_word_url: null,
    audio_example_url: null,
    separable: false,
    sg_only: false,
    pl_only: false,
    verb_forms: null,
  }),
);
describe("visual practice", () => {
  it("never attaches an illustration to a near spelling or a different grammatical identity", () => {
    expect(visualFor(words.find((w) => w.lemma === "Baum")!)).toBe(
      "/vocabulary/tree.png",
    );
    expect(
      visualFor({ lemma: "Baumhaus", pos: "noun", article: "das" }),
    ).toBeNull();
    expect(visualFor({ lemma: "Baum", pos: "verb", article: null })).toBeNull();
    expect(
      visualFor({ lemma: "Baum", pos: "noun", article: "die" }),
    ).toBeNull();
  });
  it("only includes explicitly illustrated items in picture games, and due mistakes in repair", () => {
    const pictured = practiceWords("picture_choice", words, {});
    expect(pictured.map((w) => w.lemma).sort()).toEqual([
      "Baum",
      "Hund",
      "Katze",
      "Sonne",
    ]);
    const states = {
      [words[0].id]: { lapses: 2 },
      [words[1].id]: { lapses: 0 },
    };
    expect(practiceWords("mistake_recall", words, states)).toEqual([words[0]]);
  });
  it("each memory word has exactly one picture and one text; a card cannot pair with itself", () => {
    const selected = practiceWords("memory_pairs", words, {});
    const original = [...selected];
    const deck = pairDeck(selected, () => 0);
    expect(deck).toHaveLength(8);
    expect(selected).toEqual(original);
    for (const w of selected) {
      const pair = deck.filter((c) => c.wordId === w.id);
      expect(pair).toHaveLength(2);
      expect(isPair(pair[0], pair[1])).toBe(true);
      expect(isPair(pair[0], pair[0])).toBe(false);
    }
    expect(
      isPair(deck[0], deck.find((c) => c.wordId !== deck[0].wordId)!),
    ).toBe(false);
  });
});

it("picture answers stay unique when the same noun exists in several sources", () => {
  const selected = practiceWords("picture_choice", words, {});
  const duplicates = selected.map((w, i) => ({
    ...w,
    id: `30000000-0000-4000-8000-00000000000${i + 1}`,
  }));
  const choices = pictureOptions(
    selected[0],
    [...selected, ...duplicates],
    () => 0.2,
  );
  expect(choices).toHaveLength(4);
  expect(new Set(choices.map((w) => `${w.article} ${w.lemma}`)).size).toBe(4);
  expect(new Set(choices.map(visualFor)).size).toBe(4);
  expect(choices.some((w) => w.id === selected[0].id)).toBe(true);
  expect(pictureOptions(selected[0], [selected[0], duplicates[0]])).toEqual([]);
});
