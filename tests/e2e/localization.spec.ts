import { test, expect } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
test("web locale persists, translates navigation and keeps German/Uzbek word content", async ({
  page,
}) => {
  await page.route("**/api/learn/catalog", (r) =>
    r.fulfill({
      json: {
        words: source,
        categories: [],
        links: [],
        states: [],
        user: null,
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: false,
          dark_mode: false,
        },
        day: "2026-11-26",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  await page.goto("/profile");
  await page.getByLabel("Interfeys tili", { exact: true }).selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByLabel("Interface language", { exact: true }),
  ).toHaveValue("en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page
    .getByLabel("Interface language", { exact: true })
    .selectOption("ru");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.getByLabel("Язык интерфейса", { exact: true })).toHaveValue(
    "ru",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/words");
  await page.getByRole("searchbox").first().fill(source[0].lemma);
  await expect(
    page.getByText(source[0].translation_uz, { exact: true }).first(),
  ).toBeVisible();
});
test("optional diagnostics sends no metrics before consent", async ({
  page,
}) => {
  let sent = 0;
  await page.route("**/api/metrics", async (route) => {
    sent++;
    const value: unknown = route.request().postDataJSON();
    expect(JSON.stringify(value)).not.toContain("answer");
    await route.fulfill({ status: 204 });
  });
  await page.goto("/");
  await page.goto("/study");
  expect(sent).toBe(0);
  await page.goto("/profile/settings");
  // The catalog endpoint may be unavailable in an unauthenticated real environment;
  // this test only checks the default-off boundary. Consent-enabled flow has a fixture below.
});
test("diagnostics opt-in emits only aggregate fields and opt-out stops collection", async ({
  page,
}) => {
  await page.route("**/api/learn/catalog", (r) =>
    r.fulfill({
      json: {
        words: source,
        categories: [],
        links: [],
        states: [],
        user: null,
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: false,
          dark_mode: false,
        },
        day: "2026-11-26",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  const payloads: unknown[] = [];
  await page.route("**/api/metrics", async (route) => {
    payloads.push(route.request().postDataJSON());
    await route.fulfill({ status: 204 });
  });
  await page.goto("/profile/settings");
  await page.getByLabel("Ixtiyoriy diagnostika").check();
  await page.goto("/study");
  await expect.poll(() => payloads.length).toBeGreaterThan(0);
  expect(Object.keys(payloads[0] as object).sort()).toEqual([
    "consent",
    "event",
    "locale",
    "platform",
  ]);
  await page.goto("/profile/settings");
  await page.getByLabel("Ixtiyoriy diagnostika").uncheck();
  const count = payloads.length;
  await page.goto("/profile");
  await expect(page.locator("main h1")).toBeVisible();
  expect(payloads.length).toBe(count);
});
