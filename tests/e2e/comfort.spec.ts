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
}
test("summary repairs the exact missed set without another graded review and survives refresh", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/session?start=1&size=5");
  await page.getByTestId("preview-next").click();
  await page.getByLabel("Nemischa javobingiz").fill(noun.lemma);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Adashilgan 1 ta so‘zni mustahkamlash",
      exact: true,
    })
    .click();
  await page.reload();
  await expect(page.getByTestId("exercise")).toBeVisible();
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  await expect(page.getByText("+0", { exact: true })).toBeVisible();
  const events = await page.evaluate(
    () => JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events,
  );
  expect(events).toHaveLength(1);
});
test("focused repair also restores inside free practice without recording progress", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/session?start=1&size=5&practice=1");
  await page.getByTestId("preview-next").click();
  await page.getByLabel("Nemischa javobingiz").fill(noun.lemma);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Adashilgan 1 ta so‘zni mustahkamlash",
      exact: true,
    })
    .click();
  await page.reload();
  await expect(page.getByTestId("exercise")).toBeVisible();
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  await expect(page.getByText("+0", { exact: true })).toBeVisible();
  const events = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events ??
      [],
  );
  expect(events).toHaveLength(0);
});
test("home puts learning before its secondary dictionary search", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "Keling, birga o‘rganamiz.",
      exact: true,
    }),
  ).toBeVisible();
  const primary = await page
    .getByRole("link", { name: "Davom etish", exact: true })
    .boundingBox();
  const search = await page
    .getByRole("searchbox", { name: "Lug‘atdan so‘z qidirish", exact: true })
    .boundingBox();
  expect(primary!.y).toBeLessThan(search!.y);
});
