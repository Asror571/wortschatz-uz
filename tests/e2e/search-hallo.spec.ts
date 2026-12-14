import { test, expect } from "@playwright/test";

// Since the "harden auth, enforce strict onboarding guard" change, /search and
// /words require a signed-in session (see lib/auth/route-guard.ts and
// tests/auth-onboarding-reengagement.test.ts) — a guest is sent to /login
// before reaching the search box, so the save-a-word flow below only
// exercises what an unauthenticated visitor can actually do.
test("Qidirish: unauthenticated visitor is sent to login before reaching search or saved words", async ({
  page,
}) => {
  await page.goto("/search");
  await expect(page).toHaveURL(/\/login\?next=%2Fsearch/);

  await page.goto("/words");
  await expect(page).toHaveURL(/\/login\?next=%2Fwords/);
});
