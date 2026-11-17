import { expect, type Page } from "@playwright/test";
export async function answerSource(
  page: Page,
  word: { lemma: string; article: string | null; translation_uz: string },
) {
  const exercise = page.getByTestId("exercise");
  await expect(exercise).toBeVisible();
  const mode = await exercise.getAttribute("data-mode");
  const german = word.article ? `${word.article} ${word.lemma}` : word.lemma;
  if (mode === "typing") {
    await page.getByLabel("Nemischa javobingiz").fill(german);
    await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  } else
    await page
      .getByRole("button", {
        name: mode === "multiple_choice_de_uz" ? word.translation_uz : german,
        exact: true,
      })
      .click();
}
