import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import source from "../fixtures/lesson1.json" with { type: "json" };
for (const width of [360, 768, 1280])
  for (const theme of ["light", "dark"]) {
    test(`key screens remain usable at ${width}px ${theme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route("**/api/learn/catalog", (route) =>
        route.fulfill({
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
              dark_mode: theme === "dark",
              theme,
            },
            day: "2026-11-27",
            daily: { new_words: 0, reviews: 0, correct: 0 },
          },
        }),
      );
      for (const path of [
        "/",
        "/study",
        "/words",
        "/games",
        "/login",
        "/profile/settings",
        "/speak",
      ]) {
        await page.goto(path);
        await expect(page.locator("h1").first()).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect
          .poll(() =>
            page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          )
          .toBe(true);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(
          results.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
          path,
        ).toEqual([]);
      }
    });
  }
