import { test, expect, type Page } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
import { answerSource } from "../helpers/study";
const words = source.slice(0, 5);
async function ready(page: Page) {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words: source,
        categories: [
          {
            id: "40000000-0000-4000-8000-000000000001",
            slug: "lektion-1",
            title_uz: "Lektion 1",
            type: "lesson",
            sort_order: 1,
            icon: null,
          },
        ],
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
test("guided session previews all five words before testing, with no progress for previews", async ({
  page,
}) => {
  await ready(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/study/session");
  await expect(
    page.getByRole("button", { name: "10 ta so‘z", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "5 ta so‘z", exact: true }).click();
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  for (const word of words) {
    await expect(
      page.getByRole("heading", { level: 2 }).filter({ hasText: word.lemma }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: word.translation_uz, exact: true }),
    ).toHaveCount(0);
    await page.getByTestId("preview-next").click();
  }
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
  for (const word of words) {
    await answerSource(page, word);
    await page
      .getByRole("button", { name: "Keyingi so‘z", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  await expect(page.getByText("+50", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
test("a corrected retry does not promote the box or create a second persisted review", async ({
  page,
}) => {
  const noun = source.find((w) => w.article)!;
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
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
        day: "2026-11-17",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  await page.goto("/study/session");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  await page.getByTestId("preview-next").click();
  await page.getByLabel("Nemischa javobingiz").fill(noun.lemma);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await expect(
    page.getByText("Mustahkamlash:", { exact: false }),
  ).toBeVisible();
  await page
    .getByLabel("Nemischa javobingiz")
    .fill(`${noun.article} ${noun.lemma}`);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  await expect(page.getByText("+0", { exact: true })).toBeVisible();
  const history = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}"),
  );
  expect(history.events).toHaveLength(1);
});
test("dictionary searches source translations and article filters, expands original details", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/words");
  const noun = source.find((w) => w.article)!;
  await page.getByLabel("So‘z qidirish", { exact: true }).fill(noun.lemma);
  await expect(page.locator("main article")).toHaveCount(1);
  await page.locator("main article button").click();
  await expect(
    page.getByRole("heading", { level: 2 }).filter({ hasText: noun.lemma }),
  ).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "So‘z oynasini yopish", exact: true })
    .click();
  await page.getByRole("button", { name: /^Filtrlar(?: \(|$)/ }).click();
  await page.getByLabel("Artikl bo‘yicha saralash").selectOption(noun.article!);
  await expect(
    page.getByText(noun.translation_uz, { exact: true }).first(),
  ).toBeVisible();
  await page.getByLabel("So‘z qidirish", { exact: true }).fill("zzzzzz");
  await expect(
    page.getByRole("heading", { name: "Mos so‘z topilmadi" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("lesson overview supports hidden meanings without saving progress and opens a focused session", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/categories");
  await page
    .locator('a[href="/lessons/40000000-0000-4000-8000-000000000001"]')
    .click();
  await expect(
    page.getByRole("heading", { name: "Lektion 1", exact: true, level: 1 }),
  ).toBeVisible({ timeout: 10000 });
  const meaning = page
    .locator("main article")
    .first()
    .getByText(source[0].translation_uz, { exact: true });
  await expect(meaning).toBeVisible();
  await page.getByRole("button", { name: "Ma’noni berkitish" }).click();
  await expect(meaning).toHaveCount(0);
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
  await page
    .getByRole("link", { name: "Darsni boshlash", exact: true })
    .click();
  await expect(page).toHaveURL(/study\/session\?category=/);
  await expect(
    page.getByRole("button", { name: "Mashg‘ulotni boshlash" }),
  ).toBeVisible();
});
test("progress starts honestly and game filters isolate a learning purpose", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/progress");
  await expect(
    page.getByRole("heading", { name: "Har bir eslash — oldinga qadam." }),
  ).toBeVisible();
  await expect(page.getByText("—", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Birinchi darsdan so‘ng shaxsiy jadval boshlanadi."),
  ).toBeVisible();
  await page.goto("/games");
  await page
    .getByRole("button", { name: "Xatolar ustida ishlash", exact: true })
    .click();
  await expect(page.locator("main article")).toHaveCount(1);
  await expect(page.locator("#mistake_recall")).toBeVisible();
});

test("Wisdom-style home search preserves the selected language and allows changing it", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/");
  await page.getByRole("radio", { name: "UZ", exact: true }).check();
  await page
    .getByRole("searchbox", { name: "Lug‘atdan so‘z qidirish", exact: true })
    .fill(source[0].translation_uz);
  await page.getByRole("button", { name: "Qidirish", exact: true }).click();
  await expect(page).toHaveURL(/lang=uz/);
  await page.getByRole("button", { name: /^Filtrlar(?: \(|$)/ }).click();
  await expect(page.getByLabel("Qidiruv yo‘nalishi")).toHaveValue("uz");
  await expect(page.locator("main article")).not.toHaveCount(0);
  await page.getByLabel("Qidiruv yo‘nalishi").selectOption("de");
  await page
    .getByRole("searchbox", { name: "So‘z qidirish", exact: true })
    .fill(source[0].lemma);
  await expect(page.locator("main article").first()).toContainText(
    source[0].lemma,
  );
});

test("home daily ring reports real zero progress and the new header remains responsive", async ({
  page,
}) => {
  await ready(page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(
    page.getByRole("progressbar", { name: "Kunlik maqsad", exact: true }),
  ).toHaveAttribute("aria-valuenow", "0");
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("searchbox", {
        name: "Lug‘atdan so‘z qidirish",
        exact: true,
      }),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("the default ten-word batch mixes both recognition directions and typing with exactly ten saved attempts", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/session");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  for (const word of source.slice(0, 10)) {
    await expect(
      page.getByRole("heading", { level: 2 }).filter({ hasText: word.lemma }),
    ).toBeVisible();
    await page.getByTestId("preview-next").click();
  }
  const modes: string[] = [];
  for (const word of source.slice(0, 10)) {
    await expect(page.getByTestId("exercise")).toBeVisible();
    modes.push((await page.getByTestId("exercise").getAttribute("data-mode"))!);
    await answerSource(page, word);
    await page
      .getByRole("button", { name: "Keyingi so‘z", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  expect(modes.slice(0, 3)).toEqual([
    "multiple_choice_de_uz",
    "multiple_choice_uz_de",
    "typing",
  ]);
  const history = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "null"),
  );
  expect(history.events).toHaveLength(10);
  expect(
    new Set(history.events.map((e: { word_id: string }) => e.word_id)).size,
  ).toBe(10);
});

test("flashcard swiping reveals first and grades only a second intentional horizontal gesture", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/session?mode=flashcard");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  await page.getByTestId("preview-next").click();
  const card = page.getByTestId("flashcard");
  await expect(card).toBeVisible();
  async function swipe(x: number, y: number) {
    await card.dispatchEvent("pointerdown", {
      pointerType: "touch",
      clientX: 180,
      clientY: 200,
    });
    await card.dispatchEvent("pointerup", {
      pointerType: "touch",
      clientX: x,
      clientY: y,
    });
  }
  await swipe(190, 380);
  await expect(
    page.getByRole("button", { name: "Yaxshi", exact: true }),
  ).toHaveCount(0);
  await swipe(300, 210);
  expect(
    await page.evaluate(() => localStorage.getItem("nemischa.guest.v1")),
  ).toBeNull();
  await expect(
    page.getByRole("button", { name: "Yaxshi", exact: true }),
  ).toBeVisible();
  await swipe(300, 210);
  await expect(
    page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
  ).toBeVisible();
  const history = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "null"),
  );
  expect(history.events).toHaveLength(1);
  expect(history.events[0].answer).toBe("known");
});
