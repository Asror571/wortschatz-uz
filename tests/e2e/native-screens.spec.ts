import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { wordSchema } from "../../lib/learning/schema";
const corpusPath = process.env.NATIVE_CATALOG_PATH;
const source = corpusPath
  ? z
      .object({ words: z.array(wordSchema) })
      .parse(JSON.parse(readFileSync(corpusPath, "utf8")))
  : { words: [] };
test.skip(
  !corpusPath,
  "Set NATIVE_CATALOG_PATH to the reviewed native corpus and start Expo web on 8088.",
);
const origin = "http://127.0.0.1:8088";
test("native preview has five tabs, clear availability, and a complete quiz with a local record", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin);
  await expect(page.getByRole("tab")).toHaveCount(5);
  for (const name of ["O‘rganish", "O‘yinlar", "Gaplash", "Profil", "Bugun"]) {
    await page.getByRole("tab", { name, exact: true }).click();
    await expect(page.getByRole("tab", { name, exact: true })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto(origin + "/game/quiz");
  for (let i = 0; i < 5; i++) {
    const prompt = page.getByTestId("game-prompt");
    await expect(prompt).toBeVisible();
    const label = (await prompt.innerText())
      .replace(/[■▲●]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const word = source.words.find(
      (w) => (w.article ? `${w.article} ${w.lemma}` : w.lemma) === label,
    );
    expect(word, label).toBeTruthy();
    await page
      .getByRole("button", { name: word!.translation_uz, exact: true })
      .click();
    await expect(page.getByText("To‘g‘ri", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Keyingi", exact: true }).click();
  }
  await expect(
    page.getByText("5 / 5 ta to‘g‘ri", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "O‘yinlarga qaytish", exact: true })
    .click();
  await expect(
    page.getByText("Shu qurilmadagi rekord: 5/5", { exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("native matching solves six unique source-backed pairs", async ({
  page,
}) => {
  await page.goto(origin + "/game/matching");
  await expect(
    page.getByText("So‘z va ma’noni bog‘lang.", { exact: true }),
  ).toBeVisible();
  const game = page.getByRole("button");
  // Left buttons are German labels; six pairs are sourced from the bundled corpus.
  for (let i = 0; i < 6; i++) {
    const labels = await game.allTextContents();
    const word = source.words.find(
      (w) =>
        labels.includes(w.article ? `${w.article} ${w.lemma}` : w.lemma) &&
        labels.includes(w.translation_uz),
    );
    expect(word).toBeTruthy();
    // Skip solved buttons: choose one currently enabled German button.
    let chosen = false;
    for (const w of source.words) {
      const de = page.getByRole("button", {
        name: w.article ? `${w.article} ${w.lemma}` : w.lemma,
        exact: true,
      });
      if ((await de.count()) === 1 && (await de.isEnabled())) {
        await de.click();
        await page
          .getByRole("button", { name: w.translation_uz, exact: true })
          .click();
        chosen = true;
        break;
      }
    }
    expect(chosen).toBe(true);
  }
  await expect(
    page.getByText("6 / 6 ta to‘g‘ri", { exact: true }),
  ).toBeVisible();
});

test("native interface language updates tabs and survives a cold web reload", async ({
  page,
}) => {
  await page.goto(origin + "/profile");
  await page.getByRole("radio", { name: "English", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "Study", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("tab", { name: "Study", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("radio", { name: "English", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("radio", { name: "Русский", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "Учиться", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
