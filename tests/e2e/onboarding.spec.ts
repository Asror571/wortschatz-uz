import { test, expect, type Page } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
import { answerSource } from "../helpers/study";
const topics = Array.from({ length: 4 }, (_, i) => ({
  id: `40000000-0000-4000-8000-00000000000${i + 1}`,
  slug: `owner-topic-0${i + 1}`,
  title_uz: ["Oila", "Oziq-ovqat", "Sayohat", "Tabiat"][i],
  type: "topic",
  sort_order: i,
  icon: null,
}));
async function ready(page: Page) {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words: source,
        categories: topics,
        links: [],
        states: [],
        user: null,
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: false,
          dark_mode: false,
        },
        day: "2026-11-17",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
}
async function finishMini(page: Page) {
  for (const word of source.slice(0, 5)) {
    await expect(
      page.getByRole("heading", { level: 2 }).filter({ hasText: word.lemma }),
    ).toBeVisible();
    await page.getByTestId("preview-next").click();
  }
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
  for (const word of source.slice(0, 5)) {
    await answerSource(page, word);
    await page
      .getByRole("button", { name: "Keyingi so‘z", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", {
      name: "Birinchi dars bajarildi!",
      exact: true,
    }),
  ).toBeVisible();
}
test("a new learner reaches five words in two taps with no signup or progress for preview", async ({
  page,
}) => {
  await ready(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("link", { name: "Davom etish", exact: true }).click();
  await expect(page).toHaveURL(/onboarding/);
  await page
    .getByRole("button", { name: "Darhol darsga", exact: true })
    .click();
  await expect(page).toHaveURL(/intro=1/);
  await expect(page.getByTestId("preview-next")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mashg‘ulotni boshlash" }),
  ).toHaveCount(0);
  await finishMini(page);
  await expect(
    page.getByRole("link", { name: "Natijamni hisobga saqlash" }),
  ).toBeVisible();
  const result = await page.evaluate(() => ({
    progress: JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "null"),
    preferences: JSON.parse(
      localStorage.getItem("wortschatz.onboarding.v1") ?? "null",
    ),
  }));
  expect(result.progress.events).toHaveLength(5);
  expect(result.preferences.state.firstLessonCompleted).toBe(true);
  expect(errors).toEqual([]);
});
test("three questions retain choices and cap favorite topics at three before the mini lesson", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/onboarding");
  await page.getByRole("button", { name: "Boshlash", exact: true }).click();
  await page
    .getByRole("button", { name: "Imtihonga tayyorlanish", exact: true })
    .click();
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await page
    .getByRole("button", { name: "A2 · Biroz bilaman", exact: true })
    .click();
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await page.getByRole("button", { name: "5 ta", exact: true }).click();
  for (const name of ["Oila", "Oziq-ovqat", "Sayohat"])
    await page.getByRole("checkbox", { name, exact: true }).click();
  await expect(
    page.getByRole("checkbox", { name: "Tabiat", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Oldingi qadam", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "A2 · Biroz bilaman", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await page
    .getByRole("button", { name: "5 so‘zli darsni boshlash", exact: true })
    .click();
  await finishMini(page);
  const state = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("wortschatz.onboarding.v1") ?? "null")
        .state,
  );
  expect(state.profile).toMatchObject({
    purpose: "exam",
    level: "A2",
    daily_goal: 5,
    topic_ids: topics.slice(0, 3).map((t) => t.id),
  });
  await page.goto("/");
  await expect(page.getByText("5 / 5", { exact: true })).toBeVisible();
});
test("corrupt preferences recover and onboarding fits all required widths", async ({
  page,
}) => {
  await ready(page);
  await page.addInitScript(() =>
    localStorage.setItem(
      "wortschatz.onboarding.v1",
      '{"state":{"profile":{"daily_goal":999}},"version":1}',
    ),
  );
  await page.goto("/onboarding");
  await expect(
    page.getByRole("heading", { name: "Nemis tiliga bugundan yaqinroq." }),
  ).toBeVisible();
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("button", { name: "Boshlash", exact: true }),
    ).toBeVisible();
  }
});
test("profile writes reject cross-origin requests and invalid choices", async ({
  page,
  baseURL,
}) => {
  const cross = await page.request.post("/api/learn/profile", {
    headers: { origin: "https://untrusted.example" },
    data: {},
  });
  expect(cross.status()).toBe(403);
  const invalid = await page.request.post("/api/learn/profile", {
    headers: { origin: new URL(baseURL ?? "http://localhost:3000").origin },
    data: { purpose: "work", level: "A1", daily_goal: 999, topic_ids: [] },
  });
  expect(invalid.status()).toBe(400);
});
