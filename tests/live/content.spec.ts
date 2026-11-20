import { z } from "zod";
import { test, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { visualFor } from "../../lib/learning/visuals";
import { german } from "../../lib/learning/exercises";
import { catalogSchema } from "../../lib/learning/schema";
import { answerSource } from "../helpers/study";
import { articleCatalogSchema } from "../../lib/articles/schema";
test("actual local source content, Auth session, study and article writes work without mocks", async ({
  page,
}) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !url ||
    !key ||
    !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname)
  )
    throw new Error("A configured local Supabase is required.");
  let ownTestUser: string | null = null;
  try {
    await page.goto("/");
    await page
      .getByRole("link", { name: "Davom etish", exact: true })
      .waitFor({ timeout: 20000 });
    const catalog = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    ownTestUser = catalog.user?.id ?? null;
    expect(catalog.internal_pilot).toBe(true);
    expect(catalog.words.length).toBeGreaterThan(0);
    expect(ownTestUser).toBeTruthy();
    const privilegedHeaders = {
      apikey: key!,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    };
    // Own ephemeral fixture account only: verify internal content stays hidden to an ordinary learner.
    const endpoint = `${url}/rest/v1/users?id=eq.${ownTestUser}`;
    try {
      expect(
        (
          await fetch(endpoint, {
            method: "PATCH",
            headers: privilegedHeaders,
            body: JSON.stringify({ auth_provider: "email" }),
          })
        ).ok,
      ).toBe(true);
      const blocked = await page.evaluate(async (word_id) => {
        const r = await fetch("/api/learn/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: crypto.randomUUID(),
            word_id,
            mode: "typing",
            answer: "hidden",
            response_ms: 1000,
            created_at: new Date().toISOString(),
            typing_mode: "lenient",
          }),
        });
        return { status: r.status, body: await r.json() };
      }, catalog.words[0].id);
      expect(blocked.status).toBe(404);
      expect(blocked.body).not.toHaveProperty("result");
    } finally {
      await fetch(endpoint, {
        method: "PATCH",
        headers: privilegedHeaders,
        body: JSON.stringify({ auth_provider: "local_pilot" }),
      });
    }
    const preferences = {
      daily_goal: 20,
      typing_mode: "lenient",
      autoplay: false,
      dark_mode: false,
      theme: "light",
      effects: true,
      session_length: 5,
      audio_speed: 1,
    };
    expect(
      await page.evaluate(
        async (settings) =>
          (
            await fetch("/api/learn/settings", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(settings),
            })
          ).status,
        preferences,
      ),
    ).toBe(200);
    const actualSettings = await page.evaluate(
      async () =>
        (await fetch("/api/learn/catalog").then((r) => r.json())).settings,
    );
    expect(actualSettings.daily_goal).toBe(20);
    expect(actualSettings.session_length).toBe(5);
    expect(
      await page.evaluate(
        async (settings) =>
          (
            await fetch("/api/learn/settings", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(settings),
            })
          ).status,
        { ...preferences, daily_goal: 10, session_length: 10 },
      ),
    ).toBe(200);
    const savedId = catalog.words[0].id;
    expect(
      await page.evaluate(
        async (word_id) =>
          (
            await fetch("/api/learn/saved", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ word_ids: [word_id], saved: true }),
            })
          ).status,
        savedId,
      ),
    ).toBe(200);
    expect(
      await page.evaluate(
        async () =>
          (await fetch("/api/learn/catalog").then((r) => r.json())).saved_ids,
      ),
    ).toContain(savedId);
    expect(
      await page.evaluate(
        async (word_id) =>
          (
            await fetch("/api/learn/saved", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ word_ids: [word_id], saved: false }),
            })
          ).status,
        savedId,
      ),
    ).toBe(200);

    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") pageErrors.push(message.text());
    });
    await page.goto("/words");
    await page
      .getByLabel("So‘z qidirish", { exact: true })
      .fill(catalog.words[0].lemma);
    await expect(page.locator("main article").first()).toContainText(
      catalog.words[0].translation_uz,
    );
    await page.goto("/study/session");
    await page.getByRole("button", { name: "5 ta so‘z", exact: true }).click();
    await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
    for (const word of catalog.words.slice(0, 5)) {
      await expect(
        page.getByRole("heading", { level: 2 }).filter({ hasText: word.lemma }),
      ).toBeVisible();
      await page.getByTestId("preview-next").click();
    }
    for (const word of catalog.words.slice(0, 5)) {
      await answerSource(page, word);
      await expect(
        page.getByRole("heading", { name: "To‘g‘ri!", exact: true }),
      ).toBeVisible();
      await page
        .getByRole("button", { name: "Keyingi so‘z", exact: true })
        .click();
    }
    await expect(
      page.getByRole("heading", { name: "Mashg‘ulot yakunlandi!" }),
    ).toBeVisible();
    const learned = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    expect(learned.states).toHaveLength(5);
    for (const state of learned.states) expect(state.box).toBe(2);
    expect(pageErrors).toEqual([]);
    await page.goto("/progress");
    await expect(
      page
        .getByRole("heading", { name: "Tanishilgan", exact: true })
        .locator(".."),
    ).toContainText("5");
    await expect(page.getByText("100%", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Keyingi takrorlash ertaga.", { exact: true }),
    ).toBeVisible();
    const updatedCatalog = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    for (const word of catalog.words.slice(0, 5))
      expect(
        updatedCatalog.states.find((s) => s.word_id === word.id)?.sm2
          ?.repetitions,
      ).toBe(1);
    const evidenceResponse = await fetch(
      `${url}/rest/v1/review_log?user_id=eq.${ownTestUser}&select=scheduler_version,quality,assisted`,
      { headers: privilegedHeaders },
    );
    expect(evidenceResponse.ok).toBe(true);
    const ratingEvidence = z
      .array(
        z.object({
          scheduler_version: z.literal("sm2-v1"),
          quality: z.number().min(3).max(4),
          assisted: z.literal(false),
        }),
      )
      .parse(await evidenceResponse.json());
    expect(ratingEvidence).toHaveLength(5);
    await page.goto("/articles");
    await page
      .getByRole("heading", { name: "Artikl Sprint", exact: true })
      .waitFor();
    const articles = articleCatalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/articles/catalog").then((r) => r.json()),
      ),
    );
    expect(articles.words.length).toBeGreaterThanOrEqual(10);
    expect(articles.rules.length).toBeGreaterThan(0);
    const buttons = page.getByRole("button", { name: "Boshlash", exact: true });
    expect(await buttons.count()).toBe(4);
    for (const button of await buttons.all())
      await expect(button).toBeEnabled();
    await page
      .locator("article")
      .filter({
        has: page.getByRole("heading", { name: "Artikl Sprint", exact: true }),
      })
      .getByRole("button", { name: "Boshlash", exact: true })
      .click();
    await page.getByLabel("Qolgan vaqt").waitFor();
    const word = articles.words[0];
    await page
      .getByRole("button", {
        name: word.article === "der" ? "die" : "der",
        exact: true,
      })
      .click();
    await expect(
      page.getByText("To‘g‘ri artiklni eslab qolamiz", { exact: true }),
    ).toBeVisible();
    const after = articleCatalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/articles/catalog").then((r) => r.json()),
      ),
    );
    expect(after.states.find((s) => s.word_id === word.id)).toMatchObject({
      box: 1,
      lapses: 1,
    });
    const supplemental = catalog.words.filter((w) => w.source_url);
    expect(supplemental).toHaveLength(16);
    expect(
      supplemental.every(
        (w) => w.lektion === null && w.source_license === "CC-BY-SA-4.0",
      ),
    ).toBe(true);
    const collection = catalog.categories.find(
      (c) => c.slug === "supplemental-basics",
    );
    expect(collection).toBeTruthy();
    await page.goto(`/study/session?category=${collection!.id}`);
    await page.getByRole("button", { name: "5 ta so‘z", exact: true }).click();
    await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
    for (const item of supplemental.slice(0, 5)) {
      await expect(
        page.getByRole("heading", { level: 2 }).filter({ hasText: item.lemma }),
      ).toBeVisible();
      await page.getByTestId("preview-next").click();
    }
    for (const item of supplemental.slice(0, 5)) {
      await answerSource(page, item);
      await page
        .getByRole("button", { name: "Keyingi so‘z", exact: true })
        .click();
    }
    const expanded = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    expect(expanded.states).toHaveLength(10);
    await page.goto("/words");
    await page.getByRole("button", { name: /^Yangi/ }).click();
    await expect(page.locator("main article")).toHaveCount(16);
    await page.getByRole("button", { name: /Rasmli/ }).click();
    await expect
      .poll(() => page.locator("main img").count())
      .toBeGreaterThanOrEqual(9);
    const imageCount = await page.locator("main img").count();
    await page.goto("/games");
    await page
      .locator("main article")
      .filter({
        has: page.getByRole("heading", { name: "Rasmni taning", exact: true }),
      })
      .getByRole("button", { name: "O‘yinni boshlash" })
      .click();
    await mkdir("artifacts/ux", { recursive: true });
    for (let i = 0; i < 5; i++) {
      await expect(
        page.getByRole("heading", {
          name: "Rasmga mos so‘zni tanlang",
          exact: true,
        }),
      ).toBeVisible();
      await expect(page.locator("main img")).toHaveCount(1);
      const image = page.locator("main img").first();
      await expect
        .poll(() =>
          image.evaluate((element: HTMLImageElement) => element.naturalWidth),
        )
        .toBeGreaterThan(0);
      const src = decodeURIComponent((await image.getAttribute("src")) ?? "");
      const target = catalog.words.find(
        (w) => !!visualFor(w) && src.includes(visualFor(w)!),
      );
      expect(target).toBeTruthy();
      if (i === 0)
        await page.screenshot({
          path: "artifacts/ux/picture-game-mobile.png",
          fullPage: true,
        });
      await page
        .getByRole("button", { name: german(target!), exact: true })
        .click();
      await page
        .getByRole("button", { name: "Keyingi savol", exact: true })
        .click();
    }
    await expect(
      page.getByRole("heading", { name: "Yaxshi mashq bo‘ldi!" }),
    ).toBeVisible();
    const afterPractice = catalogSchema.parse(
      await page.evaluate(() =>
        fetch("/api/learn/catalog").then((r) => r.json()),
      ),
    );
    expect(afterPractice.states).toHaveLength(10);
    expect(afterPractice.daily).toEqual(expanded.daily);
    expect(pageErrors).toEqual([]);
    const comparison = await page.evaluate(() =>
      fetch("/api/audio-comparison").then((r) => r.json()),
    );
    expect(comparison.samples).toHaveLength(25);
    const evidence = {
      vocabulary: catalog.words.length,
      nouns: articles.words.length,
      rules: articles.rules.length,
      internalPilot: true,
      wordStateSaved: true,
      guidedSessionWordsSaved: learned.states.length,
      dictionarySearchVerified: true,
      supplementalSourcePairs: supplemental.length,
      supplementalStudyWordsSaved: 5,
      picturedWords: imageCount,
      practiceDoesNotWriteSrs: true,
      articleMistakeSaved: true,
      allFourGamesEnabled: true,
      audioComparisonReady: comparison.ready,
      horizontalOverflow: await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    };
    await writeFile(
      "artifacts/import/live-verification.json",
      JSON.stringify(evidence, null, 2) + "\n",
    );
    expect(evidence.horizontalOverflow).toBe(false);
  } finally {
    if (ownTestUser) {
      const removed = await fetch(`${url}/auth/v1/admin/users/${ownTestUser}`, {
        method: "DELETE",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ should_soft_delete: false }),
      });
      if (!removed.ok)
        throw new Error("Could not clean up the isolated live-test account.");
    }
  }
});
