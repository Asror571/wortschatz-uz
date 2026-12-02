import { test, expect } from "@playwright/test";

test.describe("Profile page responsive & theme checks", () => {
  for (const vp of [
    { name: "mobile-390", width: 390, height: 844 },
    { name: "desktop-1280", width: 1280, height: 800 },
  ]) {
    test(`renders profile cleanly without horizontal scroll (${vp.name})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/profile");
      await expect(page.locator("h1")).toBeVisible();

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);
    });
  }

  test("switches theme between light and dark in profile settings", async ({
    page,
  }) => {
    await page.goto("/profile");
    const themeSelect = page.getByLabel(/Mavzu|Тема|Theme/i);
    await expect(themeSelect).toBeVisible();
    await themeSelect.selectOption("dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await themeSelect.selectOption("light");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});
