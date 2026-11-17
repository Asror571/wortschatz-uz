import { test, expect, type Page } from "@playwright/test";
import source from "../../content/supplemental/wiktionary-de-uz.json" with { type: "json" };
const consoleErrors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const messages: string[] = [];
  consoleErrors.set(page, messages);
  page.on("console", (message) => {
    if (message.type() === "error") messages.push(message.text());
  });
});
test.afterEach(({ page }) => {
  expect(consoleErrors.get(page)).toEqual([]);
});
const pictured = source.words.filter((w) =>
  ["Baum", "Hund", "Katze", "Sonne"].includes(w.lemma),
);
const words = pictured.map((w) => ({
  ...w,
  example_de: null,
  example_uz: null,
  audio_word_url: null,
  audio_example_url: null,
  separable: false,
  sg_only: false,
  pl_only: false,
  verb_forms: null,
}));
async function ready(page: Page) {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words,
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
        day: "2026-11-17",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
}
async function start(page: Page, title: string) {
  await page.goto("/games");
  await page
    .locator("article")
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) })
    .getByRole("button", { name: "O‘yinni boshlash" })
    .click();
}
const assets: Record<string, string> = {
  tree: "Baum",
  cat: "Katze",
  dog: "Hund",
  sun: "Sonne",
};
async function target(page: Page) {
  await expect(
    page.getByRole("heading", {
      name: /Rasmga (mos so‘zni tanlang|qarab nemischa yozing)/,
    }),
  ).toBeVisible();
  await expect(page.locator("main img")).toHaveCount(1);
  const src = decodeURIComponent(
    (await page.locator("main img").first().getAttribute("src")) ?? "",
  );
  const lemma = Object.entries(assets).find(([asset]) =>
    src.includes(`/vocabulary/${asset}.png`),
  )?.[1];
  return words.find((w) => w.lemma === lemma)!;
}
test("picture recognition completes without any SRS or XP writes and hides mobile navigation", async ({
  page,
}) => {
  await ready(page);
  let writes = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/learn/review")) writes++;
  });
  await start(page, "Rasmni taning");
  await expect(
    page.getByRole("navigation", { name: "Asosiy navigatsiya" }),
  ).toHaveCount(0);
  for (let i = 0; i < 4; i++) {
    const word = await target(page);
    expect(word).toBeTruthy();
    await page
      .getByRole("button", {
        name: `${word.article} ${word.lemma}`,
        exact: true,
      })
      .click();
    await page
      .getByRole("button", { name: "Keyingi savol", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Yaxshi mashq bo‘ldi!" }),
  ).toBeVisible();
  await expect(
    page.getByText("4 ta so‘zdan 4 tasini yordamsiz to‘g‘ri topdingiz."),
  ).toBeVisible();
  expect(writes).toBe(0);
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
});
test("memory pairs keep names and images absent until flipped and permit one pair at a time", async ({
  page,
}) => {
  await ready(page);
  await start(page, "Xotira juftliklari");
  await expect(page.locator("main img")).toHaveCount(0);
  await page.getByTestId(`pair-picture-${words[0].id}`).click();
  await page.getByTestId(`pair-word-${words[1].id}`).click();
  await expect(
    page.getByText("Bu juftlik mos emas.", { exact: false }),
  ).toBeVisible();
  await expect(page.getByTestId(`pair-word-${words[2].id}`)).toBeDisabled();
  await page.getByRole("button", { name: "Yopish va qayta izlash" }).click();
  await expect(page.locator("main img")).toHaveCount(0);
  for (const word of words) {
    await page.getByTestId(`pair-picture-${word.id}`).click();
    await page.getByTestId(`pair-word-${word.id}`).click();
  }
  await expect(
    page.getByText("4 ta juftlikni 5 ta urinishda topdingiz."),
  ).toBeVisible();
});
test("hinted correct spelling is practice, not an unaided success", async ({
  page,
}) => {
  await ready(page);
  await start(page, "Rasmdan so‘zga");
  for (let i = 0; i < 4; i++) {
    const word = await target(page);
    await page
      .getByRole("button", { name: "O‘zbekcha yordam", exact: false })
      .click();
    await page
      .getByLabel("Artikl va nemischa so‘z", { exact: true })
      .fill(`${word.article} ${word.lemma}`);
    await page
      .getByRole("button", { name: "Javobni tekshirish", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Yordam bilan mashq qildingiz" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Keyingi savol", exact: true })
      .click();
  }
  await expect(
    page.getByText("4 ta so‘zdan 0 tasini yordamsiz to‘g‘ri topdingiz."),
  ).toBeVisible();
});
test("source and picture collections are separate, images render, and source attribution is visible", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/words");
  await page.getByRole("button", { name: /Rasmli/ }).click();
  await expect(page.locator("main article")).toHaveCount(4);
  await expect(page.locator("main img")).toHaveCount(4);
  await page.locator("main article button").first().click();
  await expect(
    page.getByRole("link", { name: "Wiktionary contributors", exact: true }),
  ).toBeVisible();
  const image = page.locator("main img").first();
  await expect
    .poll(() => image.evaluate((e: HTMLImageElement) => e.naturalWidth))
    .toBeGreaterThan(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("word builder completes source spellings and stays a rehearsal", async ({
  page,
}) => {
  await ready(page);
  await start(page, "So‘z ustasi");
  for (let i = 0; i < 4; i++) {
    await expect(
      page.getByRole("heading", {
        name: "Harflardan nemischa so‘z tuzing",
        exact: true,
      }),
    ).toBeVisible();
    let targetWord = words[0];
    for (const item of words)
      if (
        await page.getByText(item.translation_uz, { exact: true }).isVisible()
      )
        targetWord = item;
    for (const letter of Array.from(
      `${targetWord.article} ${targetWord.lemma}`,
    )) {
      const buttons = await page
        .getByRole("button", {
          name: letter === " " ? "Bo‘sh joy" : letter,
          exact: true,
        })
        .all();
      for (const button of buttons)
        if (await button.isEnabled()) {
          await button.click();
          break;
        }
    }
    await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Yordamsiz topdingiz!", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Keyingi savol", exact: true })
      .click();
  }
  await expect(
    page.getByText("4 ta so‘zdan 4 tasini yordamsiz to‘g‘ri topdingiz."),
  ).toBeVisible();
});
test("mistake workshop draws only recorded lapses without saving a review", async ({
  page,
}) => {
  const item = words[0];
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words,
        categories: [],
        links: [],
        states: [
          {
            word_id: item.id,
            box: 1,
            due_at: "2026-11-17T00:00:00Z",
            correct_streak: 0,
            lapses: 1,
            first_seen_at: "2026-11-16T00:00:00Z",
            last_reviewed_at: "2026-11-16T00:00:00Z",
            mastered: false,
            revision: 0,
          },
        ],
        user: {
          id: "50000000-0000-4000-8000-000000000001",
          display_name: "Test",
        },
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
  let saves = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/learn/review")) saves++;
  });
  await start(page, "Xatolar ustaxonasi");
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${item.article} ${item.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page
    .getByRole("button", { name: "Keyingi savol", exact: true })
    .click();
  await expect(
    page.getByText("1 ta so‘zdan 1 tasini yordamsiz to‘g‘ri topdingiz."),
  ).toBeVisible();
  expect(saves).toBe(0);
});

test("picture choices remain unique across duplicated source nouns", async ({
  page,
}) => {
  await ready(page);
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words: [
          ...words,
          ...words.map((w, i) => ({
            ...w,
            id: `30000000-0000-4000-8000-00000000000${i + 1}`,
          })),
        ],
        categories: [],
        links: [],
        states: [],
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
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  await start(page, "Rasmni taning");
  for (let i = 0; i < 4; i++) {
    const word = await target(page);
    const choices = page.locator("main .answer-choice");
    await expect(choices).toHaveCount(4);
    expect(new Set(await choices.allTextContents()).size).toBe(4);
    await page
      .getByRole("button", {
        name: `${word.article} ${word.lemma}`,
        exact: true,
      })
      .click();
    await page
      .getByRole("button", { name: "Keyingi savol", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Yaxshi mashq bo‘ldi!" }),
  ).toBeVisible();
});
