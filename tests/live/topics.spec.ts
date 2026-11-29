import { test, expect } from "@playwright/test";
import { catalogSchema } from "../../lib/learning/schema";
import { categoryWords } from "../../lib/learning/insights";
import source from "../../content/user-topics/words.json" with { type: "json" };
import { answerSource } from "../helpers/study";
test("owner topics contain all 301 exact source entries and save a real topic-scoped session", async ({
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
    await page.goto("/categories?view=topic");
    await page
      .getByRole("heading", { name: "Mavzu bo‘yicha yodlang", exact: true })
      .waitFor();
    const catalog = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    ownUser = catalog.user?.id ?? null;
    expect(catalog.internal_pilot).toBe(true);
    expect(ownUser).toBeTruthy();
    const owner = catalog.words.filter(
      (w) => w.source === "owner_provided_topics_v1",
    );
    expect(owner).toHaveLength(301);
    for (const topic of source.topics) {
      const category = catalog.categories.find((c) => c.slug === topic.slug)!;
      const actual = categoryWords(category, catalog);
      const expected = source.words.filter((w) => w.topic_slug === topic.slug);
      expect(
        actual.map((w) => ({
          lemma: w.lemma,
          article: w.article,
          plural: w.plural,
          translation_uz: w.translation_uz,
          level: w.level,
        })),
      ).toEqual(
        expected.map((w) => ({
          lemma: w.lemma,
          article: w.article,
          plural: w.plural,
          translation_uz: w.translation_uz,
          level: w.level,
        })),
      );
    }
    await page
      .getByRole("searchbox", { name: "Mavzu qidirish" })
      .fill("Begrüßung");
    await page
      .getByRole("link", { name: "Yodlashni boshlash", exact: true })
      .click();
    await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
    const group = owner
      .filter((w) => source.words.slice(0, 10).some((s) => s.id === w.id))
      .sort(
        (a, b) =>
          source.words.findIndex((w) => w.id === a.id) -
          source.words.findIndex((w) => w.id === b.id),
      );
    for (const word of group) {
      await expect(page.locator(".word-face h2")).toContainText(word.lemma);
      await page.getByTestId("preview-next").click();
    }
    for (const word of group) {
      await answerSource(page, word);
      await page
        .getByRole("button", { name: "Keyingi so‘z", exact: true })
        .click();
    }
    await expect(
      page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
    ).toBeVisible();
    const after = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    expect(after.states.map((s) => s.word_id).sort()).toEqual(
      group.map((w) => w.id).sort(),
    );
    expect(after.daily).toEqual({ new_words: 10, reviews: 10, correct: 10 });
    expect(errors).toEqual([]);
    await page.goto("/categories?view=topic");
    await page
      .getByRole("searchbox", { name: "Mavzu qidirish" })
      .fill("Familie");
    await expect(
      page.getByRole("link", { name: "Mavzuni mashq qilish", exact: true }),
    ).toHaveAttribute("href", /practice=1/);
  } finally {
    if (ownUser) {
      const removed = await fetch(`${url}/auth/v1/admin/users/${ownUser}`, {
        method: "DELETE",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ should_soft_delete: false }),
      });
      if (!removed.ok) throw new Error("Isolated account cleanup failed");
    }
  }
});
