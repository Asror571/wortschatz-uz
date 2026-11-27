import { test, expect } from "@playwright/test";
const empty = {
  words: [],
  categories: [],
  links: [],
  states: [],
  saved_ids: [],
  user: null,
  settings: {
    daily_goal: 10,
    typing_mode: "lenient",
    autoplay: false,
    dark_mode: false,
  },
  day: "2026-11-27",
  daily: { new_words: 0, reviews: 0, correct: 0 },
};
for (const signedIn of [false, true]) {
  test(`empty catalog explains access without dead ends (${signedIn ? "learner" : "guest"})`, async ({
    page,
  }) => {
    await page.route("**/api/learn/catalog", (route) =>
      route.fulfill({
        json: {
          ...empty,
          user: signedIn
            ? {
                id: "40000000-0000-4000-8000-000000000099",
                display_name: "Learner",
              }
            : null,
        },
      }),
    );
    for (const path of [
      "/study/categories",
      "/study/lessons",
      "/study",
      "/words",
      "/study/session?start=1",
    ]) {
      await page.goto(path);
      await expect(
        page.getByRole("heading", {
          name: "Darslar hali ochilmagan",
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        page.getByText(
          signedIn
            ? "Hozir hisobingiz uchun o‘rganishga ochilgan so‘zlar yo‘q."
            : "Mehmonlar uchun ochilgan lug‘at hozircha yo‘q.",
          { exact: false },
        ),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Qayta urinish", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Filtrlarni tozalash", exact: true }),
      ).toHaveCount(0);
      await expect(page.getByRole("link", { name: /Davom etish/ })).toHaveCount(
        0,
      );
    }
  });
}
