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
  await page
    .getByRole("button", { name: "Harflardan yordam", exact: true })
    .click();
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

test("letter assistance is persisted and productive reinforcement cannot double-count a grade", async ({
  page,
}) => {
  await ready(page);
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByText(
      "Yordam bilan topildi. Keyingi safar yordamsiz eslab ko‘ramiz.",
      { exact: true },
    ),
  ).toBeVisible();
  const initial = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}"),
  );
  expect(initial.events).toHaveLength(1);
  expect(initial.events[0]).toMatchObject({
    scheduler_version: "sm2-v1",
    assisted: true,
  });
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await page
    .getByRole("button", { name: "Yordamsiz eslab ko‘rish", exact: true })
    .click();
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  const next = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}"),
  );
  expect(next.events).toEqual(initial.events);
});
test("a word detail opens only its own source flashcard as ungraded practice", async ({
  page,
}) => {
  await ready(page);
  await page.goto(`/words/${noun.id}`);
  await page
    .getByRole("link", { name: "Kartochka bilan mustahkamlash", exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`word=${noun.id}`));
  await page.getByTestId("preview-next").click();
  await page
    .getByRole("button", { name: "Tarjimasini ko‘rish", exact: true })
    .click();
  for (const name of ["Qayta", "Qiyin", "Yaxshi", "Oson"])
    await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Yaxshi", exact: true }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
});

test("first free-practice answer never claims a repeated attempt or scheduled review", async ({
  page,
}) => {
  await ready(page);
  await page.goto(`/study/session?mode=typing&start=1&size=5&practice=1`);
  await page.getByTestId("preview-next").click();
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Javobni to‘g‘ri topdingiz. Bu erkin mashq: XP va takrorlash jadvali o‘zgarmadi.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(/Mustahkamlash: bu qo‘shimcha urinish/),
  ).toHaveCount(0);
});
