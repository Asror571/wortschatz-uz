import { describe, it, expect } from "vitest";
import source from "./fixtures/article-nouns.json";
import { wordSchema } from "../lib/learning/schema";
import { articleEventSchema, ruleSchema } from "../lib/articles/schema";
import {
  nounPool,
  ruleMatches,
  gameWords,
  articleScore,
  sprintExpired,
  memoryRevealing,
  articleGuestStates,
  articleDaily,
} from "../lib/articles/core";
import { readArticleHistory } from "../lib/articles/guest";
import { initialState } from "../lib/srs";
const words = source.map((w) => wordSchema.parse(w));
const rule = ruleSchema.parse({
  id: "71000000-0000-4000-8000-000000000001",
  kind: "suffix",
  pattern: "-tion",
  article: "die",
  explanation_uz: "die: -ung, -heit, -keit, -schaft, -tion, -ität, -ik.",
  examples: [],
  exceptions: [],
});
const now = new Date("2026-11-16T18:59:59Z");
describe("article game planning and rules", () => {
  it("uses only singular nouns with unambiguous known articles", () => {
    expect(
      nounPool([
        words[0],
        { ...words[1], article: null },
        { ...words[2], pl_only: true },
        { ...words[3], pos: "phrase" },
      ]),
    ).toEqual([words[0]]);
  });
  it("matches suffixes, actual article and explicit exceptions together", () => {
    const word = words.find((w) => w.lemma === "Information")!;
    expect(ruleMatches(word, rule, [])).toBe(true);
    expect(ruleMatches({ ...word, article: "das" }, rule, [])).toBe(false);
    expect(
      ruleMatches(word, { ...rule, exceptions: ["die Information"] }, []),
    ).toBe(false);
  });
  it("does not execute patterns as regex and rejects empty suffixes", () => {
    expect(
      ruleMatches(
        words[0],
        { ...rule, pattern: ".*", article: words[0].article! },
        [],
      ),
    ).toBe(false);
    expect(
      ruleMatches(
        words[0],
        { ...rule, pattern: "-", article: words[0].article! },
        [],
      ),
    ).toBe(false);
  });
  it("semantic rules require a teacher-maintained explicit link", () => {
    const semantic = {
      ...rule,
      kind: "semantic" as const,
      article: words[0].article!,
    };
    expect(ruleMatches(words[0], semantic, [])).toBe(false);
    expect(
      ruleMatches(words[0], semantic, [
        { word_id: words[0].id, rule_id: rule.id },
      ]),
    ).toBe(true);
  });
  it("requires exactly ten distinct eligible words for baskets", () => {
    expect(
      gameWords("article_baskets", words, {}, [], [], now, 10, 100),
    ).toHaveLength(10);
    expect(
      gameWords("article_baskets", words.slice(0, 9), {}, [], [], now, 10, 100),
    ).toEqual([]);
    expect(
      gameWords("article_baskets", words, {}, [], [], now, 5, 100),
    ).toEqual([]);
  });
  it("uses due articles before new nouns and excludes future states", () => {
    const states = {
      [words[1].id]: initialState(now),
      [words[2].id]: { ...initialState(now), due_at: "2026-12-01T00:00:00Z" },
    };
    const deck = gameWords(
      "article_sprint",
      words,
      states,
      [],
      [],
      now,
      1,
      100,
    );
    expect(deck.map((w) => w.id)).toEqual([words[1].id, words[0].id]);
  });
  it("suffix detective only includes matching approved-rule candidates", () => {
    const deck = gameWords(
      "article_suffix",
      words,
      {},
      [rule],
      [],
      now,
      20,
      100,
    );
    expect(deck.length).toBeGreaterThan(0);
    expect(deck.every((w) => ruleMatches(w, rule, []))).toBe(true);
    expect(
      gameWords("article_suffix", words, {}, [], [], now, 10, 100),
    ).toEqual([]);
  });
});
describe("timers and XP", () => {
  it("expires sprint at precisely 60 seconds", () => {
    const end = "2026-11-16T19:00:59Z";
    expect(sprintExpired(end, now)).toBe(false);
    expect(sprintExpired(end, new Date("2026-11-16T19:00:58.999Z"))).toBe(
      false,
    );
    expect(sprintExpired(end, new Date(end))).toBe(true);
  });
  it("hides memory article after three seconds", () => {
    const end = "2026-11-16T19:00:02Z";
    expect(memoryRevealing(end, new Date("2026-11-16T19:00:01.999Z"))).toBe(
      true,
    );
    expect(memoryRevealing(end, new Date(end))).toBe(false);
  });
  it("awards +10 per correct answer and +10 on each five-answer sprint streak", () => {
    expect(articleScore(4, true, "article_sprint")).toEqual({
      streak: 5,
      xp: 20,
      bonus: 10,
    });
    expect(articleScore(9, true, "article_sprint").bonus).toBe(10);
    expect(articleScore(4, false, "article_sprint")).toEqual({
      streak: 0,
      xp: 0,
      bonus: 0,
    });
    expect(articleScore(4, true, "article_memory").bonus).toBe(0);
  });
});
describe("independent guest article state", () => {
  const event = articleEventSchema.parse({
    id: "72000000-0000-4000-8000-000000000001",
    word_id: words[0].id,
    mode: "article_sprint",
    answer: "der",
    response_ms: 1000,
    created_at: now.toISOString(),
  });
  it("wrong articles enter box 1 without touching word SRS", () => {
    const ordinary = Object.freeze({
      [words[0].id]: Object.freeze({ ...initialState(now), box: 4 as const }),
    });
    const state = articleGuestStates([event, event], words);
    expect(state[words[0].id]).toMatchObject({ box: 1, lapses: 1 });
    expect(ordinary[words[0].id].box).toBe(4);
  });
  it("rejects malformed/unknown history versions and ignores later lessons", () => {
    expect(readArticleHistory("bad")).toEqual([]);
    expect(
      readArticleHistory(JSON.stringify({ version: 2, events: [event] })),
    ).toEqual([]);
    expect(articleGuestStates([event], [{ ...words[0], lektion: 2 }])).toEqual(
      {},
    );
  });
  it("applies the Tashkent day boundary and deduplicates daily counts", () => {
    const second = {
      ...event,
      id: "72000000-0000-4000-8000-000000000002",
      created_at: "2026-11-16T19:00:00Z",
    };
    expect(
      articleDaily([event, event, second], new Date("2026-11-16T19:00:01Z")),
    ).toMatchObject({ new_words: 0, reviews: 1 });
  });
});
