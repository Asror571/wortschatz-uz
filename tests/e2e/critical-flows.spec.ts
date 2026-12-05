import { test, expect } from "@playwright/test";

test.describe("Phase 8 Critical User Flows", () => {
  test("Onboarding 6-step flow -> A0 path", async ({ page }) => {
    await page.goto("/onboarding");
    await page.getByRole("button", { name: "Boshlash" }).click();
    await page.getByRole("button", { name: "Davom etish" }).click();
    await page.getByRole("button", { name: "Davom etish" }).click();
    await page.getByRole("button", { name: "Davom etish" }).click();
    await page.getByRole("button", { name: "Davom etish" }).click();
    await page.getByRole("button", { name: /Mehmon sifatida davom etish/i }).click();
    await expect(page).toHaveURL(/\/a0/);
  });

  test("Roadmap -> open Lesson 1 sheet -> launch Lesson Runner", async ({ page }) => {
    await page.goto("/roadmap");
    await page.getByRole("button", { name: /Dars 1/i }).first().click();
    await page.getByRole("button", { name: /Boshlash/i }).click();
    await expect(page).toHaveURL(/\/lesson\/a1-u1-l1/);
  });

  test("Health endpoint returns ok with BILLING_ENABLED=false", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBe(true);
    const data = await res.json();
    expect(data.status).toBe("ok");
    expect(data.flags.billingEnabled).toBe(false);
  });
});
