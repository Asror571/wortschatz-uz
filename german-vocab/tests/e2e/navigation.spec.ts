import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import source from "../fixtures/lesson1.json" with { type: "json" };
import { answerSource } from "../helpers/study";
const ids = [
  "40000000-0000-4000-8000-000000000001",
  "40000000-0000-4000-8000-000000000002",
];
async function ready(page: Page, internalPilot = false) {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words: source,
        categories: ids.map((id, i) => ({
          id,
          slug: `topic-${i}`,
          title_uz: i ? "Ovqat" : "Oila",
          type: "topic",
          sort_order: i,
          icon: null,
        })),
        links: source.slice(0, 10).map((w, i) => ({
          word_id: w.id,
          category_id: ids[i < 5 ? 0 : 1],
          sort_order: i,
        })),
        states: [],
        internal_pilot: internalPilot,
        user: internalPilot
          ? {
              id: "40000000-0000-4000-8000-000000000099",
              display_name: "Sinov",
            }
          : null,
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
test("intro redirect and refresh render cards without runtime timing errors", async ({
  page,
}) => {
  await ready(page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/study?intro=1");
  await expect(page).toHaveURL(/\/study\/session\?intro=1/);
  await expect(page.locator(".word-face h2")).toBeVisible();
  await page.getByTestId("preview-next").click();
  const secondWord = await page.locator(".word-face h2").innerText();
  await page.reload();
  await expect(page.locator(".word-face h2")).toHaveText(secondWord);
  expect(errors).toEqual([]);
});
test("hub drilldown starts five words, resumes feedback without duplicate reviews and returns to the collection", async ({
  page,
}) => {
  await ready(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/study");
  await expect(
    page.getByRole("heading", { name: "Nimani yodlaymiz?" }),
  ).toBeVisible();
  await page.locator('main a[href="/study/categories"]').click();
  await page.locator('main a[href^="/study/categories/topic-0"]').click();
  await page
    .getByRole("link", { name: /Yodlashni boshlash/ })
    .last()
    .click();
  await expect(page).toHaveURL(/\/study\/session\?/);
  for (const w of source.slice(0, 5)) {
    await expect(page.locator(".word-face h2")).toContainText(w.lemma);
    await page.getByTestId("preview-next").click();
  }
  await answerSource(page, source[0]);
  await page.reload();
  // Refresh preserves a draft; Hub Continue explicitly restores it.
  await page.goto("/study");
  await page.getByRole("link", { name: /Davom etish/ }).click();
  await expect(
    page.getByRole("button", { name: "Keyingi so‘z", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  for (const w of source.slice(1, 5)) {
    await answerSource(page, w);
    await page
      .getByRole("button", { name: "Keyingi so‘z", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  const events = await page.evaluate(
    () => JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events,
  );
  expect(events).toHaveLength(5);
  expect(new Set(events.map((e: { word_id: string }) => e.word_id)).size).toBe(
    5,
  );
  await page.getByRole("link", { name: "Chiqish", exact: true }).click();
  await expect(page).toHaveURL(/\/study\/categories\/topic-0/);
  expect(errors).toEqual([]);
});
test("collection filters survive detail/back and multiple collections form one URL", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/categories?q=Oila&level=A1");
  await page.locator('main a[href^="/study/categories/topic-0"]').click();
  await page.getByRole("link", { name: /bo‘limiga qaytish/ }).click();
  await expect(page).toHaveURL(/q=Oila/);
  await expect(page.getByRole("searchbox")).toHaveValue("Oila");
  await page.goto("/study/categories");
  await page.getByRole("button", { name: "Tanlash", exact: true }).click();
  await page.getByRole("checkbox").nth(0).click();
  await expect(page.getByRole("checkbox").nth(0)).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await page.getByRole("checkbox").nth(1).click();
  await expect(page.getByRole("checkbox").nth(1)).toHaveAttribute(
    "aria-checked",
    "true",
  );
  const link = page.getByRole("link", { name: /Boshlash/ });
  await expect(link).toHaveAttribute(
    "href",
    new RegExp(`categories=${ids[0]}%2C${ids[1]}`),
  );
});
test("dictionary compact filters and word sheet retain search and guest saved words", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/words");
  await expect(page.locator("#dictionary-filters")).toHaveCount(0);
  const word = source[0];
  await page
    .getByRole("searchbox", { name: "So‘z qidirish", exact: true })
    .fill(word.lemma);
  await page.locator("main article button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /so‘zini saqlash/ })
    .click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/q=/);
  await page.goto("/study/my-words");
  await expect(
    page.getByRole("button", { name: new RegExp(word.lemma) }).first(),
  ).toBeVisible();
});
test("new navigation screens fit required widths", async ({ page }) => {
  await ready(page);
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/study",
      "/study/categories",
      "/study/categories/topic-0",
      "/study/articles",
      "/profile",
      "/words",
    ]) {
      await page.goto(path);
      await expect(page.locator("main h1")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${path} at ${width}`,
      ).toBe(true);
    }
  }
});
test("article drilldown starts only its noun pool and exit keeps a resumable set", async ({
  page,
}) => {
  await ready(page);
  const noun = source.find((w) => w.pos === "noun" && w.article && !w.pl_only)!;
  await page.goto(`/study/articles/${noun.article}`);
  await page
    .getByRole("link", { name: /Yodlashni boshlash/ })
    .last()
    .click();
  await expect(page.locator(".word-face h2")).toContainText(noun.lemma);
  await page
    .getByRole("button", { name: "Mashg‘ulotdan chiqish", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Chiqish", exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`/study/articles/${noun.article}`));
  await page.goto("/study");
  await expect(page.getByRole("link", { name: /Davom etish/ })).toHaveAttribute(
    "href",
    /resume=1/,
  );
});
test("word deep links return to the exact filtered library", async ({
  page,
}) => {
  await ready(page);
  await page.goto(
    `/words/${source[0].id}?from=${encodeURIComponent("/words?q=" + source[0].lemma + "&lang=de")}`,
  );
  await expect(page.locator(".word-face")).toContainText(source[0].lemma);
  await page.getByRole("link", { name: /bo‘limiga qaytish/ }).click();
  await expect(
    page.getByRole("searchbox", { name: "So‘z qidirish", exact: true }),
  ).toHaveValue(source[0].lemma);
  await expect(page).toHaveURL(/lang=de/);
});
test("library begins with three learning cards and new words opens its own collection", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/words");
  const cards = page.getByRole("region", { name: "Yodlash yo‘lini tanlang" });
  await expect(cards.getByRole("link")).toHaveCount(3);
  await expect(
    cards.getByRole("link", { name: /Kategoriya bo‘yicha yodlash/ }),
  ).toHaveAttribute("href", "/study/categories");
  await expect(
    cards.getByRole("link", { name: /Xatolar ustida ishlash/ }),
  ).toHaveAttribute("href", "/study/my-words?tab=difficult");
  await cards.getByRole("link", { name: /Yangi so‘zlar/ }).click();
  await expect(page).toHaveURL(/\/study\/new$/);
  await expect(
    page.getByRole("heading", { name: "Yangi so‘zlar", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Yodlashni boshlash", exact: true }),
  ).toHaveAttribute("href", /personal=new/);
});

test("new-word session resumes its first graded answer after refresh", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/session?personal=new&start=1&size=5");
  for (const word of source.slice(0, 5)) {
    await expect(page.locator(".word-face h2")).toContainText(word.lemma);
    await page.getByTestId("preview-next").click();
  }
  await answerSource(page, source[0]);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Keyingi so‘z", exact: true }),
  ).toBeVisible();
  const events = await page.evaluate(
    () => JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events,
  );
  expect(events).toHaveLength(1);
});
test("foreground catalog failure keeps current collection and offers retry", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/categories/topic-0");
  await expect(
    page.getByRole("heading", { name: "Oila", exact: true }),
  ).toBeVisible();
  await page.unroute("**/api/learn/catalog");
  await page.route("**/api/learn/catalog", (r) =>
    r.fulfill({ status: 503, json: { error: "unavailable" } }),
  );
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(
    page.getByRole("heading", { name: "Oila", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: "Aloqa uzildi" }),
  ).toBeVisible();
  await ready(page);
  await page
    .getByRole("button", { name: "Qayta ulanish", exact: true })
    .click();
  await expect(page.getByText(/Aloqa uzildi/)).toHaveCount(0);
});

test("study selectors stay separate from the five-tab review navigation", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study");
  await expect(
    page.getByTestId("study-selectors").getByRole("link"),
  ).toHaveCount(3);
  for (const width of [360, 390, 430, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Study width ${width}`,
    ).toBe(true);
  }
  const nav = page.getByRole("navigation", { name: "Asosiy navigatsiya" });
  await expect(nav.getByRole("link")).toHaveCount(5);
  await nav.getByRole("link", { name: "O‘yinlar", exact: true }).click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(
    nav.getByRole("link", { name: "O‘yinlar", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    nav.getByRole("link", { name: "O‘rganish", exact: true }),
  ).not.toHaveAttribute("aria-current");
});

test("home resume card reports its actual remaining words and preserves the session", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/session?mode=typing&practice=1&start=1&size=5");
  await page.getByTestId("preview-next").click();
  await answerSource(page, source[0]);
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await expect(page.locator(".word-face h2")).toContainText(source[1].lemma);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Qolgan 4 ta so‘z", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("4 ta so‘z · o‘z sur’atingizda", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "10 ta yangi so‘z bilan tanishing",
      exact: true,
    }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Davom etish", exact: true }).click();
  await expect(page.locator(".word-face h2")).toContainText(source[1].lemma);
});

test("short-phone home keeps the main learning action above the bottom navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await ready(page, true);
  await page.goto("/");
  const action = page.getByRole("link", { name: "Davom etish", exact: true });
  await expect(action).toBeVisible();
  const box = await action.boundingBox();
  const navigation = await page
    .getByRole("navigation", { name: "Asosiy navigatsiya" })
    .last()
    .boundingBox();
  expect(box).not.toBeNull();
  expect(navigation).not.toBeNull();
  expect(box!.y + box!.height).toBeLessThanOrEqual(navigation!.y);
});

test("collection search clears without losing focus and unavailable levels do not mislead", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/categories?q=Oila&level=A1");
  await expect(
    page.getByText("1 ta to‘plam topildi", { exact: true }),
  ).toBeVisible();
  const levels = page.getByRole("group", { name: "Daraja bo‘yicha filtrlash" });
  await expect(
    levels.getByRole("button", { name: "B2", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "To‘plam qidiruvini tozalash", exact: true })
    .click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await expect(
    page.getByText("2 ta to‘plam topildi", { exact: true }),
  ).toBeVisible();
  await page.goto("/study/categories?level=B2");
  await expect(
    levels.getByRole("button", { name: "B2", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByText("0 ta to‘plam topildi", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Filtrlarni tozalash", exact: true })
    .click();
  await expect(
    page.getByText("2 ta to‘plam topildi", { exact: true }),
  ).toBeVisible();
});

test("session exit dialog is named, keyboard contained and returns focus", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/study/session?mode=typing&practice=1&start=1&size=5");
  const trigger = page.getByRole("button", {
    name: "Mashg‘ulotdan chiqish",
    exact: true,
  });
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await trigger.click();
    const dialog = page.getByRole("dialog", {
      name: "Mashg‘ulotdan chiqamizmi?",
      exact: true,
    });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(
      /Bu erkin mashq: XP va takrorlash jadvali o‘zgarmaydi/,
    );
    await expect(
      dialog.getByRole("button", { name: "Mashg‘ulotga qaytish", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      dialog.getByRole("link", { name: "Chiqish", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      dialog.getByRole("button", { name: "Bekor qilish", exact: true }),
    ).toBeFocused();
    const result = await new AxeBuilder({ page })
      .include("dialog[open]")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});
