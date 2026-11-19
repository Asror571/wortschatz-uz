import { test, expect } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
const noun = source.find((w) => w.article)!;
async function ready(page: import("@playwright/test").Page) {
  await page.route("**/api/learn/catalog", (r) =>
    r.fulfill({
      json: {
        words: [noun],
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
        day: "2026-11-19",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  await page.goto("/study/session?mode=typing&start=1&size=5");
  await page.getByTestId("preview-next").click();
}
test("typing shows exactly its source answer letters including article and space", async ({
  page,
}) => {
  await ready(page);
  const bank = page.getByRole("group", {
    name: "Shu javobning harflari",
    exact: true,
  });
  const expected = `${noun.article} ${noun.lemma}`;
  const labels = await bank
    .getByRole("button")
    .evaluateAll((buttons) =>
      buttons.map((b) =>
        b.getAttribute("aria-label") === "Bo‘sh joy" ? " " : b.textContent,
      ),
    );
  expect(labels.sort()).toEqual(Array.from(expected).sort());
  for (const char of expected) {
    await bank
      .getByRole("button", {
        name: char === " " ? "Bo‘sh joy" : char,
        exact: true,
      })
      .first()
      .click();
  }
  await expect(page.getByLabel("Nemischa javobingiz")).toHaveValue(expected);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
  ).toBeVisible();
});
test("letter button inserts at the caret and replaces the selected text", async ({
  page,
}) => {
  await ready(page);
  const input = page.getByLabel("Nemischa javobingiz");
  await input.fill("xyz");
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(1, 2));
  const char = Array.from(noun.lemma)[0];
  await page
    .getByRole("group", { name: "Shu javobning harflari", exact: true })
    .getByRole("button", { name: char, exact: true })
    .first()
    .click();
  await expect(input).toHaveValue(`x${char}z`);
  await expect(input).toBeFocused();
});
