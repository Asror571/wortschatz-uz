import { expect, it } from "vitest";
import { catalogSchema, wordSchema } from "../lib/learning/schema";
import {
  emptySelection,
  selectWords,
  readSelection,
  sessionHref,
  safeReturn,
  collectionProgress,
} from "../lib/navigation/core";
import { draftSchema, resumable } from "../lib/navigation/store";
import source from "./fixtures/lesson1.json";
const words = source.slice(0, 3).map((w) => wordSchema.parse(w));
const ids = [
  "40000000-0000-4000-8000-000000000001",
  "40000000-0000-4000-8000-000000000002",
];
const catalog = catalogSchema.parse({
  words,
  categories: ids.map((id, i) => ({
    id,
    slug: `topic-${i}`,
    title_uz: `${i}`,
    type: "topic",
    sort_order: i,
    icon: null,
  })),
  links: [
    { category_id: ids[0], word_id: words[1].id, sort_order: 1 },
    { category_id: ids[0], word_id: words[0].id, sort_order: 2 },
    { category_id: ids[1], word_id: words[0].id, sort_order: 1 },
    { category_id: ids[1], word_id: words[2].id, sort_order: 2 },
  ],
  states: [],
  user: { id: ids[0], display_name: null },
  settings: {},
  day: "2026-11-17",
  daily: { new_words: 0, reviews: 0, correct: 0 },
});
it("combines collections in source order without double grading shared words", () => {
  expect(
    selectWords(catalog, { ...emptySelection, categoryIds: ids }, {}).map(
      (w) => w.id,
    ),
  ).toEqual([words[1].id, words[0].id, words[2].id]);
  expect(
    selectWords(catalog, { ...emptySelection, categoryIds: ["missing"] }, {}),
  ).toEqual([]);
});
it("article training excludes plural-only nouns and other parts of speech", () => {
  const c = {
    ...catalog,
    words: words.map((w, i) => ({
      ...w,
      article: "die" as const,
      pos: "noun" as const,
      pl_only: i === 1,
    })),
  };
  expect(
    selectWords(c, { ...emptySelection, article: "die" }, {}).map((w) => w.id),
  ).toEqual([words[0].id, words[2].id]);
});
it("personal sets only contain visible saved or recorded difficult words", () => {
  expect(
    selectWords(catalog, { ...emptySelection, personal: "saved" }, {}, [
      words[1].id,
      "hidden",
    ]),
  ).toEqual([words[1]]);
  expect(
    selectWords(
      catalog,
      { ...emptySelection, personal: "difficult" },
      { [words[0].id]: { lapses: 2 } },
    ),
  ).toEqual([words[0]]);
});
it("selection URLs round trip and return links cannot leave known app routes", () => {
  const selection = {
    ...emptySelection,
    categoryIds: ids,
    article: "der" as const,
    reviewOnly: true,
  };
  const href = sessionHref(selection);
  expect(
    readSelection(
      Object.fromEntries(new URL(href, "https://example.com").searchParams),
    ),
  ).toEqual(selection);
  for (const value of [
    "https://bad.test",
    "//bad.test",
    "/study\\evil",
    "/words\nLocation: bad",
    "/studyevil",
  ])
    expect(safeReturn(value)).toBe("/words");
  expect(safeReturn("/study/categories?q=Familie&level=A1")).toBe(
    "/study/categories?q=Familie&level=A1",
  );
});
it("progress never counts state outside the collection", () => {
  expect(
    collectionProgress(words, {
      [words[0].id]: { mastered: true },
      hidden: { mastered: true },
    }),
  ).toEqual({ seen: 1, total: 3, mastered: 1, percent: 33 });
  expect(collectionProgress([], {}).percent).toBe(0);
});
it("resume is account scoped and expires at midnight in Tashkent", () => {
  const draft = draftSchema.parse({
    scope: "guest",
    day: "2026-11-17",
    href: "/study/session",
    stage: "exercise",
    remaining: [words[0].id],
    introductions: [],
    initialSize: 1,
    introTotal: 0,
    activeMode: "typing",
    selectedMode: "auto",
    attempts: [],
    feedback: null,
    shown: [],
    retries: {},
    reinforced: [],
    pending: null,
  });
  expect(resumable(draft, "guest", new Date("2026-11-17T18:59:59Z"))).toBe(
    true,
  );
  expect(resumable(draft, "guest", new Date("2026-11-17T19:00:00Z"))).toBe(
    false,
  );
  expect(resumable(draft, "another", new Date("2026-11-17T12:00:00Z"))).toBe(
    false,
  );
  expect(
    draftSchema.safeParse({ ...draft, remaining: ["invalid"] }).success,
  ).toBe(false);
});

it("new word collections exclude every previously assessed word", () => {
  expect(
    selectWords(
      catalog,
      { ...emptySelection, personal: "new" },
      { [words[0].id]: { lapses: 0 } },
    ),
  ).toEqual([words[1], words[2]]);
  expect(readSelection({ personal: "new" }).personal).toBe("new");
});

it("five tabs retain ownership of legacy dictionary and review routes", async () => {
  const { activeTab } = await import("../lib/navigation/tabs");
  expect(activeTab("/study/review")).toBe("/");
  expect(activeTab("/study/lessons/1")).toBe("/study");
  expect(activeTab("/study/articles/der")).toBe("/study");
  expect(activeTab("/speak")).toBe("/speak");
  expect(activeTab("/profile/settings")).toBe("/profile");
  expect(activeTab("/games")).toBe("/games");
  expect(activeTab("/articles")).toBe("/games");
  expect(activeTab("/words/one")).toBe("/study");
});
