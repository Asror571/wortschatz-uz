import { describe, it, expect } from "vitest";
import source from "./fixtures/lesson1.json";
import {
  wordSchema,
  eventSchema,
  type ReviewEvent,
} from "../lib/learning/schema";
import {
  availableModes,
  options,
  matchingSet,
  cloze,
  supportsMode,
  shuffled,
  evaluate,
} from "../lib/learning/exercises";
import { readGuest, guestStates } from "../lib/learning/guest";
const words = source.map((w) => wordSchema.parse(w));
const base = eventSchema.parse({
  id: "10000000-0000-4000-8000-000000000001",
  word_id: words[0].id,
  mode: "flashcard",
  answer: "known",
  created_at: "2026-11-16T10:00:00Z",
  response_ms: 1000,
});
describe("exercise availability and grading", () => {
  it("uses four distinct choices and omits impossible tests", () => {
    expect(options(words[0], words, "multiple_choice_de_uz")).toHaveLength(4);
    expect(
      new Set(options(words[0], words, "multiple_choice_de_uz")).size,
    ).toBe(4);
    expect(options(words[0], [words[0]], "multiple_choice_de_uz")).toEqual([]);
  });
  it("uses exactly six unique German/Uzbek pairs", () => {
    const pairs = matchingSet(words[0], words);
    expect(pairs).toHaveLength(6);
    expect(new Set(pairs.map((w) => w.translation_uz)).size).toBe(6);
    expect(matchingSet(words[0], words.slice(0, 5))).toEqual([]);
  });
  it("does not invent audio or examples", () => {
    expect(supportsMode(words[0], words, "listening")).toBe(false);
    expect(cloze(words[0])).toBeNull();
    expect(availableModes(words[0], words, 5)).toEqual(["typing"]);
  });
  it("uses an exact source substring for cloze, not part of another word", () => {
    const phrase = { ...words[0], example_de: words[0].lemma };
    expect(cloze(phrase)).toEqual({ before: "", after: "" });
    expect(cloze({ ...phrase, example_de: `x${words[0].lemma}x` })).toBeNull();
  });
  it("never treats missing noun articles as fully correct", () => {
    const word = words.find((w) => w.article)!;
    expect(evaluate(word, "typing", word.lemma, "lenient").correct).toBe(false);
  });
  it("shuffles without losing repeated tokens", () =>
    expect(shuffled(["a", "a", "b"], () => 0).sort()).toEqual(["a", "a", "b"]));
});
describe("guest history", () => {
  it("validates version and event shape", () => {
    expect(readGuest("bad")).toEqual([]);
    expect(readGuest(JSON.stringify({ version: 2, events: [base] }))).toEqual(
      [],
    );
    expect(
      readGuest(JSON.stringify({ version: 1, events: [base] })),
    ).toHaveLength(1);
  });
  it("replays events once, in chronological order, and restricts guests to lesson 1", () => {
    const wrong: ReviewEvent = {
      ...base,
      id: "10000000-0000-4000-8000-000000000002",
      answer: "unknown",
      created_at: "2026-11-16T11:00:00Z",
    };
    const result = guestStates([wrong, base, base], words);
    expect(result[words[0].id]).toMatchObject({
      box: 1,
      lapses: 1,
      correct_streak: 0,
    });
    expect(guestStates([base], [{ ...words[0], lektion: 2 }])).toEqual({});
  });
});

import { currentStreak } from "../lib/learning/progress";
it("keeps a streak alive until the end of the next Tashkent day", () => {
  const days = ["2026-11-14", "2026-11-15"];
  expect(currentStreak(days, new Date("2026-11-16T18:59:59Z"))).toBe(2);
  expect(currentStreak(days, new Date("2026-11-16T19:00:00Z"))).toBe(0);
  expect(
    currentStreak([...days, "2026-11-16"], new Date("2026-11-16T10:00:00Z")),
  ).toBe(3);
  expect(currentStreak([], new Date("2026-11-16T10:00:00Z"))).toBe(0);
});
it("does not offer punctuation-only translation distractors as a second correct choice", () => {
  const variant = {
    ...words[1],
    translation_uz: words[0].translation_uz + ".",
  };
  const choices = options(
    words[0],
    [words[0], variant, ...words.slice(2)],
    "multiple_choice_de_uz",
  );
  expect(choices).toHaveLength(4);
  expect(choices).not.toContain(variant.translation_uz);
});
