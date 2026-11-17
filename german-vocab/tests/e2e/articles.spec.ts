import { test, expect, type Page } from "@playwright/test";
import source from "../fixtures/article-nouns.json" with { type: "json" };
import { wordSchema } from "../../lib/learning/schema";
import {
  gameModeSchema,
  articleEventSchema,
  type ArticleGame,
} from "../../lib/articles/schema";
import { articleScore } from "../../lib/articles/core";
import { review } from "../../lib/srs";
const words = source.map((w) => wordSchema.parse(w));
const first = words.filter((w) => w.lektion === 1);
const user = "78000000-0000-4000-8000-000000000001";
const rule = {
  id: "79000000-0000-4000-8000-000000000001",
  kind: "suffix",
  pattern: "-tion",
  article: "die",
  explanation_uz: "die: -ung, -heit, -keit, -schaft, -tion, -ität, -ik.",
  examples: ["die Information"],
  exceptions: [],
};
async function catalog(
  page: Page,
  account = false,
  selected = account ? words : first,
  rules: unknown[] = [],
) {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words: selected,
        categories: [],
        links: [],
        states: [],
        user: account ? { id: user, display_name: "Test" } : null,
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: true,
          dark_mode: false,
        },
        day: "2026-11-16",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  await page.route("**/api/articles/catalog", (route) =>
    route.fulfill({
      json: {
        user_id: account ? user : null,
        goal: 10,
        words: selected,
        rules,
        links: [],
        states: [],
        day: "2026-11-16",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
}
async function start(page: Page, name: string) {
  await page
    .locator("article")
    .filter({ has: page.getByRole("heading", { name, exact: true }) })
    .getByRole("button", { name: "Boshlash", exact: true })
    .click();
}
async function fakeAccountGame(page: Page, deck = words.slice(0, 10)) {
  let game: ArticleGame | null = null;
  await page.route("**/api/articles/start", async (route) => {
    const mode = gameModeSchema.parse(route.request().postDataJSON().mode);
    const now = new Date().toISOString();
    game = {
      id: "80000000-0000-4000-8000-000000000001",
      mode,
      word_ids: deck.map((w) => w.id),
      current_index: 0,
      started_at: now,
      ends_at:
        mode === "article_sprint"
          ? new Date(Date.parse(now) + 60000).toISOString()
          : null,
      reveal_until:
        mode === "article_memory"
          ? new Date(Date.parse(now) + 3000).toISOString()
          : null,
      finished_at: null,
      correct_streak: 0,
      correct_count: 0,
      answer_count: 0,
      xp: 0,
      revision: 0,
    };
    await route.fulfill({
      json: { game, remaining_ms: mode === "article_sprint" ? 60000 : null },
    });
  });
  await page.route("**/api/articles/answer", async (route) => {
    const event = articleEventSchema.parse(
      route.request().postDataJSON().event,
    );
    if (!game) throw new Error("no session");
    const word = deck.find((w) => w.id === event.word_id)!;
    const correct = event.answer === word.article;
    const score = articleScore(game.correct_streak, correct, game.mode);
    const index = game.current_index + 1;
    game = {
      ...game,
      current_index: index,
      correct_count: game.correct_count + (correct ? 1 : 0),
      correct_streak: score.streak,
      answer_count: game.answer_count + 1,
      xp: game.xp + score.xp,
      revision: game.revision + 1,
      finished_at:
        game.mode !== "article_sprint" && index >= deck.length
          ? new Date().toISOString()
          : null,
    };
    await route.fulfill({
      json: {
        status: "saved",
        correct,
        xp_delta: score.xp,
        bonus: score.bonus,
        game,
        rule: game.mode === "article_suffix" ? rule : null,
        state: {
          ...review(null, correct, new Date(event.created_at)),
          word_id: word.id,
          revision: 0,
        },
      },
    });
  });
}
test("empty content and rule cards remain honest at 360px", async ({
  page,
}) => {
  await catalog(page, false, []);
  await page.goto("/articles");
  await expect(
    page.getByText("Qoida kartochkalari o‘qituvchi tasdiqlagach ko‘rinadi."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Boshlash", exact: true }),
  ).toHaveCount(4);
  for (const button of await page
    .getByRole("button", { name: "Boshlash", exact: true })
    .all())
    await expect(button).toBeDisabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("sprint ends after 60 seconds and mistakes enter only article SRS", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-11-16T10:00:00Z") });
  await catalog(page);
  await page.goto("/articles");
  await start(page, "Artikl Sprint");
  await expect(page.getByLabel("Qolgan vaqt")).toContainText("60");
  await page.getByRole("button", { name: "der", exact: true }).click();
  await expect(
    page.getByText("To‘g‘ri artiklni eslab qolamiz", { exact: true }),
  ).toBeVisible();
  await page.clock.fastForward(60000);
  await expect(
    page.getByRole("heading", { name: "Artikl mashg‘uloti yakunlandi!" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Yana eslab qoladigan so‘zlar" }),
  ).toBeVisible();
  const state = await page.evaluate(() => ({
    articles: JSON.parse(
      localStorage.getItem("nemischa.guest.articles.v1") ?? "{}",
    ),
    words: localStorage.getItem("nemischa.guest.v1"),
  }));
  expect(state.articles.events).toHaveLength(1);
  expect(state.words).toBeNull();
});
test("five consecutive sprint answers earn one +10 bonus", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-16T10:00:00Z") });
  await catalog(page);
  await page.goto("/articles");
  await start(page, "Artikl Sprint");
  for (let i = 0; i < 5; i++) {
    await page
      .getByRole("button", {
        name: first[i % first.length].article!,
        exact: true,
      })
      .click();
    if (i < 4)
      await page
        .getByRole("button", { name: "Davom etish", exact: true })
        .click();
  }
  await expect(
    page.getByText("5 ta ketma-ket to‘g‘ri javob: +10 XP bonus!"),
  ).toBeVisible();
  await page.clock.fastForward(60000);
  await expect(page.getByText("+60", { exact: true })).toBeVisible();
});
test("memory shows the article then removes it before enabling answers", async ({
  page,
}) => {
  await catalog(page, false, [first[0]]);
  await page.goto("/articles");
  await start(page, "Rang xotirasi");
  const button = page.getByRole("button", {
    name: first[0].article!,
    exact: true,
  });
  await expect(button).toBeDisabled();
  await expect(
    page.locator("main article").getByText(first[0].article!, { exact: false }),
  ).toBeVisible();
  await expect(button).toBeEnabled({ timeout: 5000 });
  await expect(
    page.locator("main article").getByText(first[0].article!, { exact: false }),
  ).toHaveCount(0);
  await button.click();
  await expect(page.getByText("To‘g‘ri!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Artikl mashg‘uloti yakunlandi!" }),
  ).toBeVisible();
});
test("baskets assigns exactly ten distinct sourced nouns", async ({ page }) => {
  await catalog(page, true);
  await fakeAccountGame(page);
  await page.goto("/articles");
  await start(page, "Uchta savat");
  for (const word of words.slice(0, 10)) {
    await page
      .getByRole("button", { name: word.article!, exact: true })
      .click();
    await page
      .getByRole("button", { name: "Davom etish", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Artikl mashg‘uloti yakunlandi!" }),
  ).toBeVisible();
  await expect(page.getByText("10 ta javobdan 10 tasi to‘g‘ri.")).toBeVisible();
  await expect(page.getByText("+100", { exact: true })).toBeVisible();
});
test("suffix game uses the published rule and exposes no guessed rule text", async ({
  page,
}) => {
  const word = words.find((w) => w.lemma === "Information")!;
  await catalog(page, true, [word], [rule]);
  await fakeAccountGame(page, [word]);
  await page.goto("/articles");
  await expect(
    page.getByText(rule.explanation_uz, { exact: true }),
  ).toBeVisible();
  await start(page, "Qo‘shimcha detektivi");
  await expect(
    page.getByText("Qo‘shimchaga e’tibor bering: -tion"),
  ).toBeVisible();
  await page.getByRole("button", { name: "der", exact: true }).click();
  await expect(
    page.getByText(rule.explanation_uz, { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Yana eslab qoladigan so‘zlar" }),
  ).toBeVisible();
});
test("article guest history joins the same authenticated merge flow", async ({
  page,
}) => {
  const event = {
    id: "81000000-0000-4000-8000-000000000001",
    word_id: first[0].id,
    mode: "article_sprint",
    answer: first[0].article,
    response_ms: 1000,
    created_at: "2026-11-16T10:00:00Z",
  };
  await page.addInitScript(
    (value) =>
      localStorage.setItem(
        "nemischa.guest.articles.v1",
        JSON.stringify({ version: 1, events: [value] }),
      ),
    event,
  );
  await catalog(page, true);
  await page.route("**/api/articles/merge", (route) =>
    route.fulfill({ json: { accepted: [event.id], deferred: false } }),
  );
  await page.goto("/auth/complete");
  await expect(
    page.getByText(
      "Progressingiz hisobingizga birlashtirildi. Davom etishga tayyorsiz.",
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("nemischa.guest.articles.v1") ?? "{}")
          .events.length,
    ),
  ).toBe(0);
});
test("article routes reject cross-origin writes", async ({ request }) => {
  for (const path of [
    "/api/articles/start",
    "/api/articles/answer",
    "/api/articles/merge",
  ])
    expect(
      (
        await request.post(path, {
          headers: { Origin: "https://attacker.invalid" },
          data: {},
        })
      ).status(),
    ).toBe(403);
});

test("deferred article merge retains unacknowledged guest events", async ({
  page,
}) => {
  const event = {
    id: "81000000-0000-4000-8000-000000000001",
    word_id: first[0].id,
    mode: "article_sprint",
    answer: first[0].article,
    response_ms: 1000,
    created_at: "2026-11-16T10:00:00Z",
  };
  await page.addInitScript(
    (value) =>
      localStorage.setItem(
        "nemischa.guest.articles.v1",
        JSON.stringify({ version: 1, events: [value] }),
      ),
    event,
  );
  await catalog(page, true);
  await page.route("**/api/articles/merge", (route) =>
    route.fulfill({ json: { accepted: [], deferred: true } }),
  );
  await page.goto("/auth/complete");
  await expect(page.getByText("Qurilmada 1 ta javob qoldi.")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("nemischa.guest.articles.v1") ?? "{}")
          .events.length,
    ),
  ).toBe(1);
});
