import { test, expect, type Page } from "@playwright/test";
import source from "../../content/user-topics/words.json" with { type: "json" };
import metadata from "../../content/user-topics/topics.json" with { type: "json" };
import { wordSchema } from "../../lib/learning/schema";
import { answerSource } from "../helpers/study";
const words = source.words.map((w) =>
  wordSchema.parse({
    ...w,
    source: "owner_provided_topics_v1",
    plural_notation: !!w.plural && /^[-¨]/u.test(w.plural),
    lektion: null,
    separable: false,
    sg_only: false,
    verb_forms: null,
    audio_example_url: null,
  }),
);
const categories = metadata.map((t) => ({
  id: t.id,
  slug: t.slug,
  title_uz: t.title_uz,
  type: "topic",
  sort_order: t.order,
  icon: "book",
}));
const links = source.words.map((w) => ({
  word_id: w.id,
  category_id: categories.find((c) => c.slug === w.topic_slug)!.id,
  sort_order:
    source.words
      .filter((x) => x.topic_slug === w.topic_slug)
      .findIndex((x) => x.id === w.id) + 1,
}));
async function ready(page: Page, goalSpent = false) {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words: [...words].reverse(),
        categories,
        links,
        states: [],
        internal_pilot: true,
        user: {
          id: "20000000-0000-4000-8000-000000000001",
          display_name: null,
        },
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: false,
          dark_mode: false,
        },
        day: "2026-11-17",
        daily: {
          new_words: goalSpent ? 10 : 0,
          reviews: goalSpent ? 10 : 0,
          correct: goalSpent ? 10 : 0,
        },
      },
    }),
  );
}
test("all thirty topics open by default and a topic session preserves its ten source words in order", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/categories");
  await expect(
    page.getByRole("tab", { name: "Mavzu bo‘yicha" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("main article")).toHaveCount(30);
  await expect(
    page.getByText("Siz bergan 30 ta mavzu · 301 ta so‘z", { exact: true }),
  ).toBeVisible();
  await page.getByRole("searchbox", { name: "Mavzu qidirish" }).fill("Familie");
  await expect(page.locator("main article")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Oila", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Yodlashni boshlash", exact: true })
    .click();
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  const family = source.words.filter((w) => w.topic_slug === "owner-topic-04");
  for (const word of family) {
    await expect(page.locator(".word-face h2")).toContainText(word.lemma);
    await page.getByTestId("preview-next").click();
  }
  await expect(page.getByTestId("exercise")).toContainText("Mutter");
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
});
test("A2 filtering retains eleven source topics and the eleven-entry antonym collection", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/categories?view=topic");
  await page.getByRole("button", { name: "A2", exact: true }).click();
  await expect(page.locator("main article")).toHaveCount(11);
  await page
    .getByRole("searchbox", { name: "Mavzu qidirish" })
    .fill("Sifatlar");
  await expect(page.locator("main article")).toHaveCount(1);
  await expect(page.locator("main article")).toContainText("11 ta so‘z");
  await expect(page.locator("main article")).not.toContainText("A1.1");
  await page
    .getByRole("searchbox", { name: "Mavzu qidirish" })
    .fill("not-a-topic");
  await expect(
    page.getByText(
      "Bu qidiruvga mos mavzu topilmadi. Filtrni o‘zgartirib ko‘ring.",
    ),
  ).toBeVisible();
});
test("the dictionary filters owner words by topic and labels preserved plural notation honestly", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/words");
  await page.getByRole("button", { name: /^Siz bergan so‘zlar/ }).click();
  await page.getByRole("button", { name: /^Filtrlar(?: \(|$)/ }).click();
  await page
    .getByLabel("Mavzu bo‘yicha filtrlash")
    .selectOption(categories[3].id);
  await expect(page.locator("main article")).toHaveCount(10);
  const row = page.locator("main article").filter({
    has: page.getByRole("button", { name: "die Mutter ona", exact: true }),
  });
  await row.getByRole("button").click();
  await expect(
    page.getByRole("dialog").getByText("Ko‘plik belgisi: ¨", { exact: true }),
  ).toBeVisible();
  await page.getByRole("dialog").locator("summary").click();
  await expect(
    page.getByRole("dialog").getByText(/Bu manbadagi qisqa yozuv/),
  ).toBeVisible();
  await expect(
    page.getByRole("dialog").getByRole("link", { name: "Yodlashni boshlash" }),
  ).toHaveAttribute("href", new RegExp(`category=${categories[3].id}`));
});
test("a topic remains playable after the daily cap with no SRS, XP or review writes", async ({
  page,
}) => {
  await ready(page, true);
  let saves = 0;
  await page.route("**/api/learn/review", (route) => {
    saves++;
    return route.fulfill({ status: 500, json: { error: "should-not-save" } });
  });
  await page.goto("/categories?view=topic");
  await page
    .locator('[data-topic-slug="owner-topic-01"]')
    .getByRole("link", { name: "Mavzuni mashq qilish", exact: true })
    .click();
  await expect(page).toHaveURL(/practice=1/);
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  const group = source.words.filter((w) => w.topic_slug === "owner-topic-01");
  for (const word of group) {
    await expect(page.locator(".word-face h2")).toContainText(word.lemma);
    await page.getByTestId("preview-next").click();
  }
  for (const word of group) {
    await answerSource(page, word);
    await page
      .getByRole("button", { name: "Keyingi so‘z", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  await expect(page.getByText("+0", { exact: true })).toBeVisible();
  expect(saves).toBe(0);
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
});
