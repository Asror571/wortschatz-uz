import { test, expect } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
for (const width of [390, 1280])
  for (const theme of ["light", "dark"] as const) {
    test(`library and settings visual baseline ${width} ${theme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(
        (theme) =>
          localStorage.setItem(
            "wortschatz.preferences.v1",
            JSON.stringify({
              version: 1,
              state: {
                guest: {
                  theme,
                  effects: false,
                  daily_goal: 10,
                  typing_mode: "lenient",
                  autoplay: false,
                  dark_mode: theme === "dark",
                  session_length: 10,
                  audio_speed: 1,
                },
              },
            }),
          ),
        theme,
      );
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
            day: "2026-11-18",
            daily: { new_words: 0, reviews: 0, correct: 0 },
          },
        }),
      );
      for (const path of ["/words", "/profile/settings"]) {
        await page.goto(path);
        await expect(page.locator("main h1")).toBeVisible();
        // Wait for client catalog hydration before screenshot caret styles touch inputs.
        if (path === "/words")
          await expect(page.locator("main article").first()).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect(page).toHaveScreenshot(
          `${path === "/words" ? "library" : "settings"}-${width}-${theme}.png`,
          { animations: "disabled", maxDiffPixelRatio: 0.01 },
        );
      }
    });
  }
