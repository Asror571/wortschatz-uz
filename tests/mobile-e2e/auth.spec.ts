import { test, expect } from "@playwright/test";
test("mobile login explains the shared account and keeps native OAuth out of web preview", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto("/login");
  await expect(page.getByText("Web va ilovada bir xil kirish usulidan foydalaning — hisobingiz bitta bo‘ladi.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Google orqali kirish", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Telegram orqali kirish", exact: true })).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("unsolicited browser callback fails closed without a session", async ({ page }) => {
  await page.goto("/auth/callback?code=unsolicited");
  await expect(page.getByRole("alert")).toContainText("Kirish yoki hisobni ulash amalga oshmadi");
  await expect(page.getByRole("button", { name: "Hisobga kirish", exact: true })).toBeVisible();
});
