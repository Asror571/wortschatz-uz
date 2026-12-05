import { test, expect } from "@playwright/test";

test("Qidirish: search 'hallo' -> open detail -> save -> appears in So'zlarim", async ({
  page,
}) => {
  await page.goto("/search");

  const searchInput = page.getByRole("searchbox");
  await searchInput.fill("hallo");

  const halloRow = page.getByTestId("search-result-hallo");
  await expect(halloRow).toBeVisible({ timeout: 5000 });
  await halloRow.click();

  const saveButton = page.getByRole("button", { name: /Saqlash/i }).first();
  await expect(saveButton).toBeVisible();
  await saveButton.click();

  await page.goto("/words");
  const savedSection = page.getByTestId("my-saved-words-section");
  await expect(savedSection).toBeVisible();
  await expect(page.getByTestId("saved-word-hallo")).toBeVisible();
});
