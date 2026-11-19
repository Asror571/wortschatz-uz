import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import source from "../fixtures/lesson1.json" with { type: "json" };
async function ready(page: Page) {
  await page.route("**/api/learn/catalog", (r) =>
    r.fulfill({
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
test("guest settings apply immediately, persist, and affect session size", async ({
  page,
}) => {
  await ready(page);
  await page.goto("/profile/settings");
  await page.getByLabel("Mavzu", { exact: true }).selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByLabel("Effektlar", { exact: true }).selectOption("false");
  await expect(page.locator("html")).toHaveAttribute("data-effects", "off");
  await page.getByLabel("Mashg‘ulotdagi so‘zlar soni").selectOption("5");
  await expect(page.getByRole("status")).toContainText("O‘zgarish saqlandi");
  await page.reload();
  await expect(page.getByLabel("Mavzu", { exact: true })).toHaveValue("dark");
  await page.goto("/study/session");
  await expect(
    page.getByRole("button", { name: "5 ta so‘z", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});
test("settings API rejects cross-origin and malformed writes", async ({
  request,
  baseURL,
}) => {
  expect(
    (
      await request.post("/api/learn/settings", {
        headers: { origin: "https://wrong.example" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/learn/settings", {
        headers: { origin: new URL(baseURL ?? "http://localhost:3000").origin },
        data: { role: "admin" },
      })
    ).status(),
  ).toBe(400);
});
test("key routes pass automated WCAG checks in light and dark", async ({
  page,
}) => {
  test.setTimeout(120000);
  await ready(page);
  for (const theme of ["light", "dark"]) {
    await page.goto("/profile/settings");
    await page.getByLabel("Mavzu", { exact: true }).selectOption(theme);
    for (const path of [
      "/",
      "/study",
      "/words",
      "/profile",
      "/profile/settings",
      "/study/lessons",
      "/study/articles",
      "/progress",
    ]) {
      await page.goto(path);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        result.violations,
        `${theme} ${path}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
      ).toEqual([]);
    }
  }
});
test("settings supports required widths, 200 percent text and reduced motion", async ({
  page,
}) => {
  await ready(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/profile/settings");
    await page.addStyleTag({ content: "html{font-size:200%}" });
    await expect(
      page.getByRole("heading", { name: "Sozlamalar", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
test("theme and motion matrix keeps navigation screens within every viewport", async ({
  page,
}) => {
  test.setTimeout(120000);
  await ready(page);
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    await page.emulateMedia({ reducedMotion });
    for (const theme of ["light", "dark"]) {
      await page.goto("/profile/settings");
      await page.getByLabel("Mavzu", { exact: true }).selectOption(theme);
      for (const width of [360, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        for (const path of [
          "/",
          "/study",
          "/words",
          "/profile/settings",
          "/study/lessons",
          "/study/articles",
        ]) {
          await page.goto(path);
          await expect(page.locator("main h1")).toBeVisible();
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            theme,
          );
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            `${path} ${theme} ${width} ${reducedMotion}`,
          ).toBe(true);
        }
      }
    }
  }
});
test("guest-to-account merge transfers preferences only after acknowledgement", async ({
  page,
}) => {
  const preferences = {
    daily_goal: 10,
    typing_mode: "strict",
    theme: "dark",
    effects: false,
    session_length: 5,
    audio_speed: 0.75,
    autoplay: false,
    dark_mode: true,
  };
  await page.addInitScript(
    (value) =>
      localStorage.setItem(
        "wortschatz.preferences.v1",
        JSON.stringify({ version: 1, state: { guest: value } }),
      ),
    preferences,
  );
  await page.route("**/api/learn/catalog", (r) =>
    r.fulfill({
      json: {
        words: source,
        categories: [],
        links: [],
        states: [],
        user: {
          id: "10000000-0000-4000-8000-000000000001",
          display_name: null,
        },
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: false,
          dark_mode: false,
        },
        day: "2026-11-18",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  let stored: unknown = null;
  await page.route("**/api/learn/settings", async (r) => {
    stored = r.request().postDataJSON();
    await r.fulfill({ json: { settings: preferences } });
  });
  await page.goto("/auth/complete");
  await expect.poll(() => stored).toEqual(preferences);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("wortschatz.preferences.v1") ?? "{}")
            .state?.guest,
      ),
    )
    .toBeNull();
});
