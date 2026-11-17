import { test, expect } from "@playwright/test";
import { catalogSchema } from "../../lib/learning/schema";
import { answerSource } from "../helpers/study";
test("real onboarding saves its profile and goal, then persists only five assessed words", async ({
  page,
}) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !url ||
    !key ||
    !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname)
  )
    throw new Error("Local Supabase required");
  let ownUser: string | null = null;
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  try {
    await page.goto("/onboarding");
    await page.getByRole("button", { name: "Boshlash", exact: true }).waitFor();
    const initial = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    ownUser = initial.user?.id ?? null;
    expect(initial.internal_pilot).toBe(true);
    expect(ownUser).toBeTruthy();
    await page.getByRole("button", { name: "Boshlash", exact: true }).click();
    await page
      .getByRole("button", { name: "Imtihonga tayyorlanish", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Davom etish", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Davom etish", exact: true })
      .click();
    await page.getByRole("button", { name: "5 ta", exact: true }).click();
    await page.getByRole("checkbox", { name: "Oila", exact: true }).click();
    await page
      .getByRole("button", { name: "5 so‘zli darsni boshlash", exact: true })
      .click();
    await expect(page).toHaveURL(/intro=1/);
    await expect(page.getByTestId("preview-next")).toBeVisible();
    const saved = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    expect(saved.settings.daily_goal).toBe(5);
    expect(saved.learning_profile).toMatchObject({
      purpose: "exam",
      level: "A1",
      daily_goal: 5,
    });
    expect(saved.learning_profile?.topic_ids).toHaveLength(1);
    expect(saved.states).toHaveLength(0);
    for (const word of initial.words.slice(0, 5)) {
      await expect(
        page.getByRole("heading", { level: 2 }).filter({ hasText: word.lemma }),
      ).toBeVisible();
      await page.getByTestId("preview-next").click();
    }
    for (const word of initial.words.slice(0, 5)) {
      await answerSource(page, word);
      await page
        .getByRole("button", { name: "Keyingi so‘z", exact: true })
        .click();
    }
    await expect(
      page.getByRole("heading", {
        name: "Birinchi dars bajarildi!",
        exact: true,
      }),
    ).toBeVisible();
    const learned = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    expect(learned.states).toHaveLength(5);
    expect(learned.daily.new_words).toBe(5);
    expect(learned.daily.reviews).toBe(5);
    expect(learned.daily.correct).toBe(5);
    expect(errors).toEqual([]);
  } finally {
    if (ownUser) {
      const result = await fetch(`${url}/auth/v1/admin/users/${ownUser}`, {
        method: "DELETE",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ should_soft_delete: false }),
      });
      if (!result.ok) throw new Error("Could not remove isolated test account");
    }
  }
});
