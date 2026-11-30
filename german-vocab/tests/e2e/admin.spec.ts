import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import source from "../fixtures/lesson1.json" with { type: "json" };
const word = {
  ...source[0],
  source: "TEST ONLY — never imported",
  status: "needs_review",
  license_status: "internal_only",
  source_page: 3,
  source_row: 4,
  raw_de: "source evidence DE",
  raw_uz: "source evidence UZ",
  qc_flags: ["fixture flag"],
  duplicate_of: null,
  reviewed_by: null,
  reviewed_at: null,
  publication_basis: "owner_requested_internal_pilot",
  image_url: null,
  visual_note_uz: null,
  review_version: 0,
  translation_ru: null,
  note_uz: null,
  pron_tip_uz: null,
  ipa: null,
  source_license: null,
};
function workspace(readonly = true) {
  return {
    role: readonly ? null : "reviewer",
    readonly,
    words: [word],
    proposals: [],
    reports: [],
    audit: [],
  };
}
test("admin local preview shows source and public blockers without enabling any writes at 360px", async ({
  page,
}) => {
  await page.route("**/api/admin/content", (r) =>
    r.fulfill({ json: workspace() }),
  );
  let learningRequests = 0;
  page.on("request", (request) => {
    if (/\/api\/(learn\/catalog|pilot\/session)/.test(request.url()))
      learningRequests++;
  });
  await page.addInitScript(() =>
    localStorage.setItem(
      "wortschatz.preferences.v1",
      JSON.stringify({
        version: 1,
        state: {
          guest: {
            theme: "system",
            effects: false,
            daily_goal: 10,
            typing_mode: "lenient",
            autoplay: false,
            dark_mode: false,
            session_length: 10,
            audio_speed: 1,
          },
        },
      }),
    ),
  );
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/admin");
  await expect(page.getByText(/Mahalliy, faqat o‘qish rejimi/)).toBeVisible();
  await page.getByTestId(`review-word-${word.id}`).click();
  await expect(
    page.getByText("source evidence DE", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("source evidence UZ", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Ommaviy tarqatish huquqi tasdiqlanmagan."),
  ).toBeVisible();
  await page.getByText("Joriy qiymatlarni tahrirlash", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Tahrirni tekshiruvga saqlash" }),
  ).toBeDisabled();
  for (const width of [360, 390, 430, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      colorScheme,
    );
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    expect(learningRequests).toBe(0);
  }
  await page.getByRole("button", { name: "Xabarlar", exact: true }).click();
  await expect(page.getByText(/Bu bo‘lim shaxsiy ma’lumotlarni/)).toBeVisible();
});
test("reviewer proposal is submitted separately and stale conflicts keep the typed proposal visible", async ({
  page,
}) => {
  let posted: Record<string, unknown> | null = null;
  await page.route("**/api/admin/content", async (r) => {
    if (r.request().method() === "POST") {
      posted = r.request().postDataJSON();
      return r.fulfill({ status: 409, json: { status: "conflict" } });
    }
    return r.fulfill({ json: workspace(false) });
  });
  await page.goto("/admin");
  await page.getByTestId(`review-word-${word.id}`).click();
  await page
    .getByLabel("O‘zgarish yoki qaror sababi", { exact: true })
    .fill("fixture review reason");
  await page.getByText("Taklifni solishtirish", { exact: true }).click();
  await page
    .getByLabel("Taklif · O‘zbekcha tarjima", { exact: true })
    .first()
    .fill(source[0].translation_uz);
  await page
    .getByRole("button", { name: "Taklifni saqlash", exact: true })
    .click();
  await expect(page.getByText(/Boshqa o‘zgarish bor/)).toBeVisible();
  expect(posted).toMatchObject({
    action: "proposal",
    id: word.id,
    revision: 0,
    data: { translation_uz_proposal: source[0].translation_uz },
  });
  expect(posted).not.toHaveProperty("translation_uz");

  await expect(
    page.getByLabel("Taklif · O‘zbekcha tarjima", { exact: true }).first(),
  ).toHaveValue(source[0].translation_uz);
});
