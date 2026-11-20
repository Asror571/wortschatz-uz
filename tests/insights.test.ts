import { describe, it, expect } from "vitest";
import {
  learningInsights,
  recommendedCategory,
  categoryWords,
} from "../lib/learning/insights";
import { catalogSchema, wordSchema } from "../lib/learning/schema";
import { initialState } from "../lib/srs";
import source from "./fixtures/lesson1.json";
const words = source.slice(0, 3).map((w) => wordSchema.parse(w));
const now = new Date("2026-11-17T18:59:00Z");
const categories = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    slug: "lektion-1",
    title_uz: "1",
    type: "lesson",
    sort_order: 1,
    icon: null,
  },
  {
    id: "40000000-0000-4000-8000-000000000002",
    slug: "lektion-2",
    title_uz: "2",
    type: "lesson",
    sort_order: 2,
    icon: null,
  },
];
const catalog = catalogSchema.parse({
  words: [
    { ...words[0], lektion: 1 },
    { ...words[1], lektion: 2 },
    { ...words[2], lektion: 2 },
  ],
  categories,
  links: [],
  states: [],
  user: { id: "10000000-0000-4000-8000-000000000001", display_name: null },
  settings: {},
  day: "2026-11-17",
  daily: { new_words: 0, reviews: 0, correct: 0 },
});
describe("learning journey insights", () => {
  it("ignores state for words outside the visible catalog", () => {
    const result = learningInsights(
      words,
      {
        hidden: initialState(now),
        [words[0].id]: { ...initialState(now), lapses: 2 },
      },
      now,
    );
    expect(result.seen).toBe(1);
    expect(result.fresh).toBe(2);
    expect(result.difficult).toEqual([words[0]]);
    expect(result.boxes).toEqual([1, 0, 0, 0, 0]);
  });
  it("uses the Tashkent day boundary for the next review", () => {
    const result = learningInsights(
      words,
      {
        [words[0].id]: { ...initialState(now), due_at: "2026-11-17T19:00:00Z" },
      },
      now,
    );
    expect(result.due).toEqual([]);
    expect(result.nextDays).toBe(1);
  });
  it("resumes a started collection before an untouched one", () => {
    expect(
      recommendedCategory(
        catalog,
        {
          [words[1].id]: {
            ...initialState(now),
            due_at: "2026-11-20T19:00:00Z",
          },
        },
        now,
      )?.slug,
    ).toBe("lektion-2");
  });
  it("prioritizes the collection containing the earliest due word", () => {
    expect(
      recommendedCategory(catalog, { [words[1].id]: initialState(now) }, now)
        ?.slug,
    ).toBe("lektion-2");
  });
  it("does not recommend locked lessons to a guest", () => {
    expect(
      recommendedCategory(
        { ...catalog, user: null },
        { [words[1].id]: initialState(now) },
        now,
      )?.slug,
    ).toBe("lektion-1");
  });
  it("selects topic words only through explicit links", () => {
    const topic = {
      ...catalog.categories[0],
      type: "topic" as const,
      slug: "topic",
    };
    expect(
      categoryWords(topic, {
        ...catalog,
        links: [{ category_id: topic.id, word_id: words[2].id }],
      }),
    ).toEqual([catalog.words[2]]);
  });
});

it("keeps the supplied order inside a topic, with stable legacy zero ranks", () => {
  const topic = {
    ...catalog.categories[0],
    type: "topic" as const,
    slug: "owner-topic-01",
  };
  const links = [
    { category_id: topic.id, word_id: words[0].id, sort_order: 2 },
    { category_id: topic.id, word_id: words[1].id, sort_order: 1 },
  ];
  expect(categoryWords(topic, { words, links }).map((w) => w.id)).toEqual([
    words[1].id,
    words[0].id,
  ]);
  expect(
    categoryWords(topic, {
      words,
      links: links.map((l) => ({ ...l, sort_order: 0 })),
    }).map((w) => w.id),
  ).toEqual([words[0].id, words[1].id]);
});
