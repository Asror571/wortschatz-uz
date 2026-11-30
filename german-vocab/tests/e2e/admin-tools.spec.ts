import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { csvFields } from "../../lib/admin/csv";
const word = "e0000000-0000-4000-8000-000000000040",
  category = "e0000000-0000-4000-8000-000000000070";
const data = {
  readonly: true,
  role: null,
  categories: [
    {
      id: category,
      slug: "fixture-category",
      title_uz: "Fixture category",
      type: "topic",
      sort_order: 0,
      icon: null,
      manage_version: 0,
    },
  ],
  rules: [],
  links: [{ word_id: word, category_id: category, sort_order: 0 }],
  rule_links: [],
  words: [
    {
      id: word,
      lemma: "FIXTURE",
      article: "der",
      pos: "noun",
      status: "published",
    },
  ],
};
function csv() {
  const row = Object.fromEntries(csvFields.map((k) => [k, ""]));
  Object.assign(row, {
    source_id: "fixture-1",
    record_type: "vocabulary",
    lemma: "FIXTURE",
    pos: "other",
    sg_only: "false",
    pl_only: "false",
    separable: "false",
    translation_uz: "Fixture value",
    lektion: "1",
    source: "TEST ONLY",
    source_sha256: "a".repeat(64),
    license_status: "internal_only",
    status: "needs_review",
    qc_flags: "[]",
  });
  return (
    csvFields.join(",") +
    "\n" +
    csvFields.map((k) => '"' + row[k].replaceAll('"', '""') + '"').join(",") +
    "\n"
  );
}
test("resources show source membership read-only, fit phone widths and pass light/dark contrast", async ({
  page,
}) => {
  await page.route("**/api/admin/resources", (r) => r.fulfill({ json: data }));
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
  let enrollments = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/pilot/session")) enrollments++;
  });
  await page.goto("/admin/resources");
  await page
    .getByRole("link", { name: "Fixture category fixture-category" })
    .click();
  await expect(page.getByLabel("O‘zbekcha nom", { exact: true })).toHaveValue(
    "Fixture category",
  );
  await expect(
    page.getByRole("button", { name: "Kategoriyani saqlash" }),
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
    expect(
      (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze())
        .violations,
    ).toEqual([]);
  }
  expect(enrollments).toBe(0);
});
test("CSV preview works locally without staging any batch or exposing history", async ({
  page,
}) => {
  const posts: string[] = [];
  await page.route("**/api/admin/resources?meta=1", (r) =>
    r.fulfill({ json: { readonly: true, role: null } }),
  );
  await page.route("**/api/admin/import", (r) => {
    if (r.request().method() === "POST")
      posts.push(r.request().postDataJSON().action);
    return r.continue();
  });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/admin/import");
  await page.getByLabel("UTF-8 CSV fayli", { exact: true }).setInputFiles({
    name: "fixture.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv()),
  });
  await page.getByRole("button", { name: "QC va oldindan ko‘rish" }).click();
  await expect(
    page.getByRole("region", { name: "Fayl tekshiruvi" }),
  ).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "FIXTURE", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Faylni tekshiruv navbatiga saqlash" }),
  ).toHaveCount(0);
  expect(posts).toEqual(["preview"]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("category editor submits captured revision and preserves the draft on conflict", async ({
  page,
}) => {
  let body: Record<string, unknown> | null = null;
  await page.route("**/api/admin/resources", async (r) => {
    if (r.request().method() === "POST") {
      body = r.request().postDataJSON();
      return r.fulfill({ status: 409, json: { status: "conflict" } });
    }
    return r.fulfill({ json: { ...data, readonly: false, role: "admin" } });
  });
  await page.goto("/admin/resources");
  await page
    .getByRole("link", { name: "Fixture category fixture-category" })
    .click();
  await page
    .getByLabel("O‘zbekcha nom", { exact: true })
    .fill("Fixture edited");
  await page
    .getByLabel("Qaror yoki o‘zgarish sababi", { exact: true })
    .fill("fixture reason");
  await page.getByRole("button", { name: "Kategoriyani saqlash" }).click();
  await expect(page.getByText(/Yozuv o‘zgargan/)).toBeVisible();
  expect(body).toMatchObject({
    kind: "category",
    id: category,
    revision: 0,
    data: { title_uz: "Fixture edited", word_ids: [word] },
  });
  await expect(page.getByLabel("O‘zbekcha nom", { exact: true })).toHaveValue(
    "Fixture edited",
  );
});
test("CSV staging needs explicit teacher confirmation and a new file invalidates the preview", async ({
  page,
}) => {
  const { inspectCSV } = await import("../../lib/admin/csv"),
    { createHash } = await import("node:crypto");
  let staged: Record<string, unknown> | null = null;
  await page.route("**/api/admin/resources?meta=1", (r) =>
    r.fulfill({ json: { readonly: false, role: "editor" } }),
  );
  await page.route("**/api/admin/import", (r) => {
    if (r.request().method() === "GET") return r.fulfill({ json: [] });
    const body = r.request().postDataJSON() as { action: string; csv: string };
    if (body.action === "stage") {
      staged = r.request().postDataJSON();
      return r.fulfill({
        json: { status: "saved", id: "e0000000-0000-4000-8000-000000000080" },
      });
    }
    const preview = inspectCSV(body.csv);
    return r.fulfill({
      json: {
        ...preview,
        sha256: createHash("sha256").update(body.csv).digest("hex"),
      },
    });
  });
  await page.goto("/admin/import");
  await page.getByLabel("UTF-8 CSV fayli", { exact: true }).setInputFiles({
    name: "fixture.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv()),
  });
  await page.getByRole("button", { name: "QC va oldindan ko‘rish" }).click();
  const save = page.getByRole("button", {
    name: "Faylni tekshiruv navbatiga saqlash",
  });
  await expect(save).toBeDisabled();
  await page
    .getByLabel("Qaror yoki o‘zgarish sababi", { exact: true })
    .fill("fixture human review");
  await page.getByLabel(/QC natijasini ko‘rdim/).check();
  await save.click();
  await expect(
    page.getByText(/Fayl alohida tekshiruv navbatiga saqlandi/),
  ).toBeVisible();
  expect(staged).toMatchObject({
    confirmed: true,
    expected_sha256: createHash("sha256").update(csv()).digest("hex"),
    csv: csv(),
  });
  await page.getByLabel("UTF-8 CSV fayli", { exact: true }).setInputFiles({
    name: "different.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv().replace("Fixture value", "Different fixture")),
  });
  await expect(
    page.getByRole("region", { name: "Fayl tekshiruvi" }),
  ).toHaveCount(0);
});
test("private statistics show an access message instead of fabricated zero metrics", async ({
  page,
}) => {
  await page.route("**/api/admin/stats", (r) =>
    r.fulfill({ status: 403, json: { error: "forbidden" } }),
  );
  await page.goto("/admin/stats");
  await expect(
    page.getByRole("alert").filter({ hasText: "staff hisobi kerak" }),
  ).toContainText("staff hisobi kerak");
  await expect(
    page.getByText("Ro‘yxatdan o‘tgan hisoblar", { exact: true }),
  ).toHaveCount(0);
});
test("lesson bulk review requires checked confirmation and submits captured source revisions without publishing", async ({
  page,
}) => {
  const { default: source } = await import("../fixtures/lesson1.json", {
    with: { type: "json" },
  });
  const w = {
    ...source[0],
    source: "TEST ONLY",
    status: "needs_review",
    license_status: "internal_only",
    source_page: 1,
    source_row: 1,
    raw_de: "Fixture source DE",
    raw_uz: "Fixture source UZ",
    qc_flags: [],
    duplicate_of: null,
    reviewed_by: null,
    reviewed_at: null,
    publication_basis: null,
    image_url: null,
    visual_note_uz: null,
    review_version: 0,
    translation_ru: null,
    note_uz: null,
    pron_tip_uz: null,
    ipa: null,
    source_license: null,
  };
  let captured: Record<string, unknown> | null = null;
  await page.route("**/api/admin/content", (r) =>
    r.fulfill({
      json: {
        role: "reviewer",
        readonly: false,
        words: [w],
        proposals: [],
        reports: [],
        audit: [],
      },
    }),
  );
  await page.route("**/api/admin/bulk", (r) => {
    captured = r.request().postDataJSON();
    return r.fulfill({ json: { status: "saved" } });
  });
  await page.goto("/admin");
  await page
    .getByRole("combobox", { name: "Dars", exact: true })
    .selectOption("1");
  await page
    .getByText("Lektion bo‘yicha nazoratli tasdiqlash", { exact: true })
    .click();
  await page
    .getByRole("button", { name: "Dastlabki 50 ta tayyor qatorni tanlash" })
    .click();
  await page
    .getByLabel("Ommaviy tasdiqlash sababi", { exact: true })
    .fill("fixture teacher review");
  const approve = page.getByRole("button", {
    name: "1 ta qatorni tasdiqlash",
    exact: true,
  });
  await expect(approve).toBeDisabled();
  expect(captured).toBeNull();
  await page.getByLabel(/Tanlangan qatorlarni manba bilan o‘qituvchi/).check();
  await approve.click();
  await expect(
    page.getByText("Saqlandi. Ro‘yxat yangilandi.", { exact: true }),
  ).toBeVisible();
  expect(captured).toMatchObject({
    lektion: 1,
    confirmed: true,
    items: [{ id: w.id, revision: 0 }],
  });
  expect(captured).not.toHaveProperty("publish");
});
