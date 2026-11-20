import { test, expect } from "@playwright/test";
import source from "../fixtures/lesson1.json" with { type: "json" };
const words = source.map((word) => ({
  ...word,
  audio_word_url: `test/${word.id}.mp3`,
}));
test("preloads five upcoming clips and plays normal/slow audio without runtime TTS", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const state = window as unknown as { __rates: number[] };
    state.__rates = [];
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      state.__rates.push(this.playbackRate);
      return Promise.resolve();
    };
  });
  await page.route("**/api/learn/catalog", (route) =>
    route.fulfill({
      json: {
        words,
        categories: [],
        links: [],
        states: [],
        user: null,
        settings: {
          daily_goal: 10,
          typing_mode: "lenient",
          autoplay: false,
          dark_mode: false,
        },
        day: "2026-11-16",
        daily: { new_words: 0, reviews: 0, correct: 0 },
      },
    }),
  );
  const seen = new Set<string>();
  const tts: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("texttospeech.googleapis.com"))
      tts.push(request.url());
  });
  await page.route("**/api/learn/audio?**", (route) => {
    const query = new URL(route.request().url()).searchParams;
    seen.add(query.get("word") ?? "");
    return route.fulfill({
      json: {
        url: `http://localhost:3001/test-audio.mp3?word=${query.get("word")}`,
      },
    });
  });
  await page.route(/\/test-audio\.mp3/, (route) =>
    route.fulfill({ body: Buffer.from([1, 2, 3]), contentType: "audio/mpeg" }),
  );
  await page.goto("/study/session");
  await page.getByRole("button", {name:"10 ta so‘z",exact:true}).click();
  await page.getByLabel("Mashq turi").selectOption("flashcard");
  await page.getByRole("button", { name: "Mashg‘ulotni boshlash" }).click();
  await expect.poll(() => seen.size).toBe(5);
  expect([...seen].sort()).toEqual(
    words
      .slice(1, 6)
      .map((w) => w.id)
      .sort(),
  );
  await page
    .getByRole("button", { name: "Talaffuzni eshitish", exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { __rates: number[] }).__rates.length,
      ),
    )
    .toBe(1);
  await page
    .getByRole("button", { name: "Sekin · 0.75×", exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __rates: number[] }).__rates),
    )
    .toEqual([1, 0.75]);
  expect(tts).toEqual([]);
});
