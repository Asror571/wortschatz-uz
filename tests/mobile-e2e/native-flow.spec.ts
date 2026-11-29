import { test, expect, type Page } from "@playwright/test";
import pack from "../../mobile/src/data/pilot.json" with { type: "json" };
import { visualFor } from "../../lib/learning/visuals";
import { wordSchema } from "../../lib/learning/schema";
const family = pack.categories.find((c) => c.slug === "owner-topic-04")!;
const links = pack.links
  .filter((l) => l.category_id === family.id)
  .sort((a, b) => a.sort_order - b.sort_order);
const words = links
  .map((l) => pack.words.find((w) => w.id === l.word_id)!)
  .slice(0, 5);
for (const width of [360, 430]) {
  test(`picture recall preview reveals source content without awarding progress at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const card = page.getByTestId("visual-recall-preview");
    const pictured = pack.words.map((word) => wordSchema.parse(word)).find((word) => visualFor(word))!;
    await expect(card.getByLabel(pictured.translation_uz, { exact: true })).toBeVisible();
    await expect(card.getByText(pictured.translation_uz, { exact: true })).toHaveCount(0);
    const before = await page.evaluate(() => (JSON.parse(localStorage.getItem("wortschatz.native.pilot.v1") ?? "{}") as { events?: unknown[] }).events ?? []);
    await card.getByRole("button", { name: "Javobni ochish", exact: true }).click();
    await expect(card.getByText(pictured.translation_uz, { exact: true })).toBeVisible();
    await expect(card.getByRole("button", { name: "So‘z kartasini ochish", exact: true })).toBeVisible();
    const after = await page.evaluate(() => (JSON.parse(localStorage.getItem("wortschatz.native.pilot.v1") ?? "{}") as { events?: unknown[] }).events ?? []);
    expect(after).toEqual(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
test("pictured collection opens a deduplicated source gallery and previews its own words", async ({ page }) => {
  const seen = new Set<string>();
  const pictured = pack.words.map((word) => wordSchema.parse(word)).filter((word) => {
    const image = visualFor(word);
    if (!image || seen.has(image)) return false;
    seen.add(image); return true;
  });
  await page.goto("/study");
  await page.getByRole("button", { name: /^Rasmli so‘zlar/ }).click();
  await expect(page).toHaveURL(/\/collection\/pictured$/);
  await expect(page.getByText(`${pictured.length} ta so‘z`, { exact: true }).filter({ visible: true })).toBeVisible();
  await page.getByRole("button", { name: "5 ta so‘zdan boshlash", exact: true }).click();
  await expect(page.getByTestId("native-preview").getByText(pictured[0].translation_uz, { exact: true })).toBeVisible();
  const events = await page.evaluate(() => (JSON.parse(localStorage.getItem("wortschatz.native.pilot.v1") ?? "{}") as { events?: unknown[] }).events ?? []);
  expect(events).toHaveLength(0);
});
async function answer(page: Page, word: (typeof words)[number]) {
  await expect(page.getByTestId("native-exercise")).toBeVisible();
  if (
    await page.getByText("To‘g‘ri ma’noni toping", { exact: true }).isVisible()
  )
    await page
      .getByRole("button", { name: word.translation_uz, exact: true })
      .click();
  else if (
    await page.getByText("Nemischa javobni toping", { exact: true }).isVisible()
  )
    await page
      .getByRole("button", {
        name: word.article ? `${word.article} ${word.lemma}` : word.lemma,
        exact: true,
      })
      .click();
  else {
    await page
      .getByLabel("Nemischa javobingiz", { exact: true })
      .pressSequentially(
        word.article ? `${word.article} ${word.lemma}` : word.lemma,
      );
    await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  }
}
test("native category session uses source words, resumes feedback and stores five unique assessed answers", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByText("O‘rganish", { exact: true }).click();
  await page.getByRole("button", { name: /^Mavzular bo‘yicha/ }).click();
  await page.getByLabel("Nemischa yoki o‘zbekcha qidiring").fill("Oila");
  await page.getByRole("button", { name: /Oila/ }).first().click();
  await page
    .getByRole("button", { name: "5 ta so‘zdan boshlash", exact: true })
    .click();
  for (let i = 0; i < words.length; i++) {
    await expect(
      page
        .getByTestId("native-preview")
        .getByText(words[i].translation_uz, { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", {
        name: i === words.length - 1 ? "Eslab ko‘ramiz" : "Keyingi so‘z",
        exact: true,
      })
      .click();
  }
  await answer(page, words[0]);
  await expect(page.getByText("To‘g‘ri!", { exact: true })).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Saqlangan mashg‘ulotdan davom eting", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await expect(page.getByText("To‘g‘ri!", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("To‘g‘ri!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  for (const word of words.slice(1)) {
    await answer(page, word);
    await page
      .getByRole("button", { name: "Keyingi so‘z", exact: true })
      .click();
  }
  await expect(
    page.getByText("Barakalla, mashq tugadi!", { exact: true }),
  ).toBeVisible();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("wortschatz.native.pilot.v1") ?? "{}"),
  );
  expect(data.events).toHaveLength(5);
  expect(
    new Set(data.events.map((e: { word_id: string }) => e.word_id)).size,
  ).toBe(5);
  expect(errors).toEqual([]);
});
test("native saved words and goal persist across reload", async ({ page }) => {
  await page.goto(`/word/${words[0].id}`);
  await page
    .getByRole("button", { name: "So‘zni saqlash", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Saqlashdan olib tashlash", exact: true }),
  ).toBeVisible();
  await page.goto("/profile");
  await page.getByRole("button", { name: "5 ta so‘z", exact: true }).click();
  await page.reload();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("wortschatz.native.pilot.v1") ?? "{}"),
  );
  expect(data.stars).toContain(words[0].id);
  expect(data.goal).toBe(5);
});
test("native mobile preview has no horizontal overflow at phone and tablet widths", async ({
  page,
}) => {
  for (const width of [360, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/study",
      "/library",
      "/review",
      "/games",
      "/profile",
    ]) {
      await page.goto(route);
      await expect(
        page.getByText("Ichki sinov · kontent tekshirilmoqda", { exact: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} ${width}`,
      ).toBe(true);
    }
  }
});

test("appearance persists, study has three drilldowns, and review has an honest empty state", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/profile");
  await page.getByRole("radio", { name: "Qorong‘i", exact: true }).click();
  await page.getByRole("radio", { name: "Katta matn", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(
            localStorage.getItem("wortschatz.native.appearance.v1") ?? "{}",
          ).largeText,
      ),
    )
    .toBe(true);
  await page.reload();
  await expect(
    page.getByRole("radio", { name: "Qorong‘i", exact: true }),
  ).toBeChecked();
  await expect(
    page.getByRole("radio", { name: "Katta matn", exact: true }),
  ).toBeChecked();
  await page.goto("/study");
  const selectors = page.getByTestId("study-selectors");
  await expect(selectors.getByRole("button")).toHaveCount(3);
  await selectors.getByRole("button", { name: /Darslar bo‘yicha/ }).click();
  await expect(page).toHaveURL(/\/collections\/lessons/);
  await expect(
    page.getByRole("button", { name: /Lektion 1 / }).first(),
  ).toBeVisible();
  await page.goto("/review");
  await expect(
    page.getByText("Bugun takrorlashga so‘z yo‘q", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Yangi darsga o‘tish", exact: true })
    .click();
  await expect(page).toHaveURL(/\/study$/);
  for (const width of [360, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/study", "/review", "/profile"]) {
      await page.goto(route);
      await expect(
        page.getByText("Ichki sinov · kontent tekshirilmoqda", { exact: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} dark+large ${width}`,
      ).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test("review starts only due words and a finished session survives theme changes", async ({
  page,
}) => {
  const word = words[0];
  await page.addInitScript(
    ({ id, answer }) => {
      localStorage.setItem(
        "wortschatz.native.pilot.v1",
        JSON.stringify({
          version: 1,
          events: [
            {
              id: "10000000-0000-4000-8000-000000000001",
              session_id: "due-seed",
              kind: "study",
              word_id: id,
              mode: "typing",
              answer,
              typing_mode: "lenient",
              response_ms: 1000,
              created_at: "2026-01-01T10:00:00Z",
            },
          ],
          stars: [],
          goal: 10,
          draft: null,
        }),
      );
    },
    {
      id: word.id,
      answer: word.article ? `${word.article} ${word.lemma}` : word.lemma,
    },
  );
  await page.goto("/review");
  await expect(
    page.getByText("1 ta so‘z tayyor", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Takrorlashni boshlash", exact: true })
    .click();
  await answer(page, word);
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await expect(
    page.getByText("Barakalla, mashq tugadi!", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Chiqish", exact: true })
    .last()
    .click();
  await page.getByRole("tab", { name: "Profil", exact: true }).click();
  await page.getByRole("radio", { name: "Qorong‘i", exact: true }).click();
  await expect(
    page.getByRole("radio", { name: "Qorong‘i", exact: true }),
  ).toBeChecked();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("wortschatz.native.pilot.v1") ?? "{}"),
  );
  expect(data.events).toHaveLength(2);
  expect(data.draft.queue).toEqual([]);
});

test("native word flashcard reveals source content and four SM-2 ratings persist once", async ({
  page,
}) => {
  await page.goto(`/word/${words[0].id}`);
  await page
    .getByRole("button", { name: "Kartochka bilan eslab ko‘rish", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Eslab ko‘ramiz", exact: true })
    .click();
  await expect(page.getByTestId("flash-recall")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Oson", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Javobni ko‘rish", exact: true })
    .click();
  for (const name of ["Qayta", "Qiyin", "Yaxshi", "Oson"])
    await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Yaxshi", exact: true }).click();
  await page.reload();
  await expect(page.getByText("To‘g‘ri!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  await page
    .getByRole("button", { name: "Yordamsiz eslab ko‘rish", exact: true })
    .click();
  await page
    .getByLabel("Nemischa javobingiz", { exact: true })
    .fill(
      words[0].article
        ? `${words[0].article} ${words[0].lemma}`
        : words[0].lemma,
    );
  await page.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.getByRole("button", { name: "Keyingi so‘z", exact: true }).click();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("wortschatz.native.pilot.v1") ?? "{}"),
  );
  expect(data.events).toHaveLength(1);
  expect(data.events[0]).toMatchObject({
    scheduler_version: "sm2-v1",
    answer: "good",
    mode: "flashcard",
  });
});
test('personal plan saves purpose, self-reported level and minutes without fabricating progress', async ({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/onboarding');
  await page.getByRole('radio',{name:'Sayohat',exact:true}).click();
  await page.getByRole('button',{name:'Davom etish',exact:true}).click();
  await page.getByRole('radio',{name:'A1',exact:true}).click();
  await page.getByRole('button',{name:'Davom etish',exact:true}).click();
  await page.getByRole('radio',{name:'10 daqiqa',exact:true}).click();
  await page.getByRole('button',{name:'Birinchi darsimni boshlash',exact:true}).click();
  await expect(page.getByTestId('native-preview')).toBeVisible();
  await page.goto('/profile');
  await page.reload();
  const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('wortschatz.native.pilot.v1')??'{}'));
  expect(data.profile).toMatchObject({purpose:'travel',level:'A1',minutes_goal:10});
  expect(data.events).toHaveLength(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
