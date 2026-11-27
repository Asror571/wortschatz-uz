import { test, expect } from "@playwright/test";
test.use({ javaScriptEnabled: false });
test("home introduction is available before JavaScript and catalog loading", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator("main header p").last()).toBeVisible();
});
