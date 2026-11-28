import { test, expect, type Page } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
import { german } from "../../lib/learning/exercises";
import { wordSchema } from "../../lib/learning/schema";
const words = source.map((w) => wordSchema.parse(w));
const categoryId = "40000000-0000-4000-8000-000000000001";
const catalog = {
  words,
  categories: [
    {
      id: categoryId,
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
    autoplay: true,
    dark_mode: false,
  },
  day: "2026-11-16",
  daily: { new_words: 0, reviews: 0, correct: 0 },
};
async function ready(page: Page) {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({ json: catalog }),
  );
}
test("empty published content is honest and mobile layout does not overflow", async ({
  page,
}) => {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({ json: { ...catalog, words: [] } }),
  );
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Darslar hali ochilmagan" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "O‘rganishga tayyorlanamiz" }),
  ).toBeVisible();
  await expect(
    page.getByText("Bugungi reja bajarildi", { exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Davom etish" })).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("a returning guest completes ten source words and retains progress after reload", async ({
  page,
}) => {
  await ready(page);
  await page.addInitScript(() =>
    localStorage.setItem(
      "wortschatz.onboarding.v1",
      JSON.stringify({
        version: 1,
        state: {
          profile: {
            purpose: "work",
            level: "A1",
            daily_goal: 10,
            topic_ids: [],
          },
          firstLessonCompleted: true,
        },
      }),
    ),
  );
  await page.goto("/");
  await page.getByRole("link", { name: "Davom etish" }).click();
  await expect(page.locator(".word-face")).toBeVisible();
  await page
    .getByRole("button", { name: "Mashg‘ulotdan chiqish", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Chiqish", exact: true })
    .click();
  await page.goto("/study/session");
  await page.getByRole("button", { name: "10 ta so‘z", exact: true }).click();
  await page.getByLabel("Mashq turi").selectOption("flashcard");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  for (let i = 0; i < 10; i++) {
    await page
      .getByRole("button", { name: "Mashq qilish", exact: true })
      .click();
    await page.getByRole("button", { name: "Tarjimasini ko‘rish" }).click();
    await page.getByRole("button", { name: "Yaxshi", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Keyingi so‘z" }).click();
  }
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  await expect(page.getByText("+100", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events
          .length,
    ),
  ).toBe(10);
  await page.reload();
  await page.goto("/");
  await expect(
    page.getByRole("progressbar", { name: "Kunlik maqsad", exact: true }),
  ).toHaveAttribute("aria-valuenow", "10");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events
          .length,
    ),
  ).toBe(10);
});
test("typing reports a missing article and does not advance the noun", async ({
  page,
}) => {
  const noun = words.find((w) => w.article)!;
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({ json: { ...catalog, words: [noun] } }),
  );
  await page.goto("/study/session");
  await page.getByLabel("Mashq turi").selectOption("typing");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  await page.getByRole("button", { name: "Mashq qilish", exact: true }).click();
  await page.getByLabel("Nemischa javobingiz").fill(noun.lemma);
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByText("Artiklni unutdingiz. Otni artikli bilan yozing."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keyingi so‘z" }).click();
  await page.getByLabel("Nemischa javobingiz").fill(german(noun));
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
  ).toBeVisible();
});
test("six-pair matching grades every pair and advances the group once", async ({
  page,
}) => {
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({ json: { ...catalog, words: words.slice(0, 6) } }),
  );
  await page.goto("/study/session");
  await page.getByLabel("Mashq turi").selectOption("matching");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  for (let i = 0; i < 6; i++)
    await page
      .getByRole("button", { name: "Mashq qilish", exact: true })
      .click();
  for (const word of words.slice(0, 6)) {
    await page.getByRole("button", { name: german(word), exact: true }).click();
    await page
      .getByRole("button", { name: word.translation_uz, exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events
          .length,
    ),
  ).toBe(6);
});
test("cross-origin auth and review requests are rejected before credentials are used", async ({
  request,
}) => {
  for (const path of [
    "/auth/google",
    "/auth/telegram/start",
    "/auth/logout",
    "/api/learn/review",
    "/api/learn/merge",
  ]) {
    const response = await request.post(path, {
      headers: { Origin: "https://attacker.invalid" },
      data: {},
    });
    expect(response.status()).toBe(403);
  }
});

test("a failed account save retries the same event before advancing", async ({
  page,
}) => {
  const noun = words.find((w) => w.article)!;
  const account = {
    ...catalog,
    words: [noun],
    user: { id: "50000000-0000-4000-8000-000000000001", display_name: "Test" },
  };
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({ json: account }),
  );
  const ids: string[] = [];
  await page.route("**/api/learn/review", async (route) => {
    const event = route.request().postDataJSON() as { id: string };
    ids.push(event.id);
    if (ids.length === 1) {
      await route.fulfill({ status: 503, json: { error: "unavailable" } });
      return;
    }
    await route.fulfill({
      json: {
        status: "saved",
        result: { correct: true, score: 1, issues: [], expected: german(noun) },
        state: {
          word_id: noun.id,
          box: 2,
          due_at: "2026-11-17T19:00:00Z",
          correct_streak: 1,
          lapses: 0,
          first_seen_at: "2026-11-16T10:00:00Z",
          last_reviewed_at: "2026-11-16T10:00:00Z",
          mastered: false,
          revision: 0,
        },
      },
    });
  });
  await page.goto("/study/session");
  await page.getByLabel("Mashq turi").selectOption("typing");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  await page.getByRole("button", { name: "Mashq qilish", exact: true }).click();
  await page.getByLabel("Nemischa javobingiz").fill(german(noun));
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Javob saqlanmadi" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Keyingi so‘z" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Qayta saqlash" }).click();
  await expect(
    page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
  ).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
});
test("deferred guest merge retains local history for a later retry", async ({
  page,
}) => {
  const event = {
    id: "60000000-0000-4000-8000-000000000001",
    word_id: words[0].id,
    mode: "flashcard",
    answer: "known",
    response_ms: 1000,
    created_at: "2026-11-16T10:00:00Z",
    typing_mode: "lenient",
  };
  await page.addInitScript(
    (value) =>
      localStorage.setItem(
        "nemischa.guest.v1",
        JSON.stringify({ version: 1, events: [value] }),
      ),
    event,
  );
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        ...catalog,
        user: {
          id: "50000000-0000-4000-8000-000000000001",
          display_name: "Test",
        },
      },
    }),
  );
  await page.route("**/api/learn/merge", (route) =>
    route.fulfill({ json: { accepted: [], deferred: true } }),
  );
  await page.goto("/auth/complete");
  await expect(page.getByText("Qurilmada 1 ta javob qoldi.")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events
          .length,
    ),
  ).toBe(1);
});
test("successful guest merge clears only acknowledged local events", async ({
  page,
}) => {
  const event = {
    id: "60000000-0000-4000-8000-000000000001",
    word_id: words[0].id,
    mode: "flashcard",
    answer: "known",
    response_ms: 1000,
    created_at: "2026-11-16T10:00:00Z",
    typing_mode: "lenient",
  };
  await page.addInitScript(
    (value) =>
      localStorage.setItem(
        "nemischa.guest.v1",
        JSON.stringify({ version: 1, events: [value] }),
      ),
    event,
  );
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        ...catalog,
        user: {
          id: "50000000-0000-4000-8000-000000000001",
          display_name: "Test",
        },
      },
    }),
  );
  await page.route("**/api/learn/merge", (route) =>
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
        JSON.parse(localStorage.getItem("nemischa.guest.v1") ?? "{}").events
          .length,
    ),
  ).toBe(0);
});

for (const mode of [
  "multiple_choice_de_uz",
  "multiple_choice_uz_de",
] as const) {
  test(`four-choice exercise works in ${mode} direction`, async ({ page }) => {
    await ready(page);
    await page.goto("/study/session");
    await page.getByLabel("Mashq turi").selectOption(mode);
    await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
    await page
      .getByRole("button", { name: "Mashq qilish", exact: true })
      .click();
    const answer =
      mode === "multiple_choice_de_uz"
        ? words[0].translation_uz
        : german(words[0]);
    await page.getByRole("button", { name: answer, exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
    ).toBeVisible();
  });
}
test("letter ordering preserves repeated characters and spaces", async ({
  page,
}) => {
  const target = words[0];
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({ json: { ...catalog, words: [target] } }),
  );
  await page.goto("/study/session");
  await page.getByLabel("Mashq turi").selectOption("scramble");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  await page.getByRole("button", { name: "Mashq qilish", exact: true }).click();
  for (const letter of Array.from(german(target))) {
    const candidates = await page
      .getByRole("button", {
        name: letter === " " ? "Bo‘sh joy" : letter,
        exact: true,
      })
      .all();
    let selected = false;
    for (const candidate of candidates) {
      if (await candidate.isEnabled()) {
        await candidate.click();
        selected = true;
        break;
      }
    }
    expect(selected).toBe(true);
  }
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
  ).toBeVisible();
});
test("cloze uses an exact source phrase without generating sentence content", async ({
  page,
}) => {
  const target = { ...words[0], example_de: words[0].lemma };
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({ json: { ...catalog, words: [target] } }),
  );
  await page.goto("/study/session");
  await page.getByLabel("Mashq turi").selectOption("cloze");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  await page.getByRole("button", { name: "Mashq qilish", exact: true }).click();
  await page.getByLabel("Nemischa javobingiz").fill(german(target));
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
  ).toBeVisible();
});
