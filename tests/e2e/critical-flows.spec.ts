import { test, expect } from "@playwright/test";

test.describe("Phase 8 Critical User Flows", () => {
  // Since the "harden auth, enforce strict onboarding guard" change, /onboarding
  // and /roadmap require a signed-in session (see lib/auth/route-guard.ts and
  // tests/auth-onboarding-reengagement.test.ts) — a guest can no longer walk
  // through onboarding or open a roadmap lesson without logging in first.
  test("Onboarding requires a session: unauthenticated visitor is sent to login", async ({
    page,
  }) => {
    await page.goto("/onboarding");
    await expect(page).toHaveURL(/\/login\?next=%2Fonboarding/);
  });

  test("Roadmap requires a session: unauthenticated visitor is sent to login", async ({
    page,
  }) => {
    await page.goto("/roadmap");
    await expect(page).toHaveURL(/\/login\?next=%2Froadmap/);
  });

  test("Health endpoint returns ok with BILLING_ENABLED=false", async ({
    request,
  }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBe(true);
    const data = await res.json();
    expect(data.status).toBe("ok");
    expect(data.flags.billingEnabled).toBe(false);
  });
});
