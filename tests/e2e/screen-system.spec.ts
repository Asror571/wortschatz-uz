import { test, expect, type Page } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
async function ready(page: Page) {
  await page.route("**/api/learn/catalog", (r) =>
    r.fulfill({
      json: {
        words: source,
        categories: [
          {
            id: "40000000-0000-4000-8000-000000000001",
            slug: "oila",
            title_uz: "Oila",
            type: "topic",
            sort_order: 1,
            icon: null,
          },
        ],
        links: source.map((w, i) => ({
          word_id: w.id,
          category_id: "40000000-0000-4000-8000-000000000001",
          sort_order: i,
        })),
        states: [],
        user: null,
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: false,
          dark_mode: false,
        },
        day: "2026-11-25",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
}
test("five tabs preserve review and dictionary access; screens fit 360px", async ({
  page,
}) => {
  await ready(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: /Takrorlash vaqti/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: "Kunlik maqsad" }).first(),
  ).toBeVisible();
  for (const path of ["/study", "/games", "/profile", "/speak"]) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const nav = page
      .locator("nav:visible")
      .filter({ has: page.locator('a[href="/speak"]') });
    await expect(nav.getByRole("link")).toHaveCount(5);
    await expect(nav.locator('a[aria-current="page"]')).toHaveCount(1);
  }
  await page.goto("/study");
  await page.getByRole("link", { name: /Lug‘at va qidiruv/ }).click();
  await expect(page).toHaveURL(/\/words$/);
  await expect(page.locator('nav:visible a[href="/study"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.goto("/study/review");
  await expect(page.locator('nav:visible a[href="/"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(errors).toEqual([]);
});
test("game launch keeps audio unavailable and opens flashcard without grading its reveal", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/games");
  const listening = page.getByRole("article").filter({
    has: page.getByRole("heading", { name: "Tinglab topish", exact: true }),
  });
  await expect(
    listening.getByRole("button", { name: "Boshlash" }),
  ).toBeDisabled();
  await expect(
    listening.getByText("Audio fayllari tayyor bo‘lgach ochiladi."),
  ).toBeVisible();
  await page.goto("/study/session?mode=flashcard&practice=1&start=1&size=5");
  // New words have an explicit introduction before the self-assessment card.
  const intro = page.getByTestId("preview-next");
  await expect(intro).toBeVisible();
  await intro.click();
  const flash = page.getByTestId("flashcard");
  await expect(flash).toBeVisible();
  await flash
    .getByRole("button", { name: "Tarjimasini ko‘rish", exact: true })
    .click();
  await expect(
    flash.getByRole("button", { name: "Yaxshi", exact: true }),
  ).toBeVisible();
  const events = await page.evaluate(() =>
    localStorage.getItem("nemischa.guest.v1"),
  );
  expect(events ? (JSON.parse(events).events?.length ?? 0) : 0).toBe(0);
});
