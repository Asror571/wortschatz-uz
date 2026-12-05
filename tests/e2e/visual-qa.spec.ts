import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-834", width: 834, height: 1194 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

const THEMES = ["light", "dark"] as const;
const ROUTES = ["/welcome", "/search", "/roadmap", "/words", "/a0", "/tests", "/profile"];

for (const vp of VIEWPORTS) {
  for (const theme of THEMES) {
    test(`Visual QA ${vp.name} (${theme}): zero overflow & zero page errors`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.context().addCookies([
        {
          name: "wortschatz_theme",
          value: theme,
          url: "http://127.0.0.1:3000",
        },
      ]);

      for (const route of ROUTES) {
        const errors: string[] = [];
        page.removeAllListeners("pageerror");
        page.on("pageerror", (e) => errors.push(e.message));

        await page.goto(route, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(300);

        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 2,
        );
        expect(hasOverflow, `Horizontal overflow on ${route} (${vp.name}/${theme})`).toBe(
          false,
        );
        expect(errors, `Runtime errors on ${route}`).toEqual([]);
      }
    });
  }
}
