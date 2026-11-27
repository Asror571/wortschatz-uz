import {
  test,
  expect,
  type BrowserContext,
  type Browser,
  type Page,
} from "@playwright/test";
import { createRequire } from "node:module";
const { createClient } = createRequire(import.meta.url)(
  "@supabase/supabase-js",
) as typeof import("@supabase/supabase-js");
import { createServerClient } from "@supabase/ssr";
import { randomUUID } from "node:crypto";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!,
  anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  service = process.env.SUPABASE_SERVICE_ROLE_KEY!;
// Explicitly local, disposable test identities. Production credentials are never accepted.
test.skip(
  !url ||
    new URL(url).hostname !== "127.0.0.1" ||
    process.env.SPEAK_ENABLED !== "true",
  "Requires local Supabase and local LiveKit.",
);
const makeAdmin=()=>createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
let admin:ReturnType<typeof makeAdmin>;
test.beforeAll(()=>{admin=makeAdmin();});
const users: string[] = [];
async function learner(
  browser: Browser,
): Promise<{ context: BrowserContext; page: Page; id: string }> {
  const email = `speak-test.${randomUUID()}@auth.local.invalid`;
  const created = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
  });
  if (created.error) throw created.error;
  const id = created.data.user.id;
  users.push(id);
  const link = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (link.error) throw link.error;
  const cookies: {
    name: string;
    value: string;
    domain: string;
    path: string;
    httpOnly: boolean;
    secure: boolean;
    sameSite: "Lax";
  }[] = [];
  const client = createServerClient(url, anon, {
    cookies: {
      getAll: () => [],
      setAll: (values) => {
        for (const c of values)
          cookies.push({
            name: c.name,
            value: c.value,
            domain: "127.0.0.1",
            path: "/",
            httpOnly: true,
            secure: false,
            sameSite: "Lax",
          });
      },
    },
  });
  const logged = await client.auth.verifyOtp({
    token_hash: link.data.properties.hashed_token,
    type: "magiclink",
  });
  if (logged.error) throw logged.error;
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:3015",
    viewport: { width: 360, height: 800 },
    permissions: ["microphone"],
  });
  await context.addCookies(cookies);
  const page = await context.newPage();
  await page.goto("/speak");
  await expect(
    page.getByRole("heading", { name: "Odam bilan gaplash", exact: true }),
  ).toBeVisible();
  return { context, page, id };
}
async function join(page: Page) {
  await page
    .getByLabel("18 yoshga to‘lganman va suhbat qoidalariga roziman.")
    .check();
  await page
    .getByRole("button", { name: "Gaplashishni boshlash", exact: true })
    .click();
}
async function receivedAudio(page: Page) {
  await expect
    .poll(() => page.locator("audio").count(), { timeout: 25000 })
    .toBeGreaterThan(0);
  return page.evaluate(async () => {
    const element = document.querySelector("audio")!;
    const stream = element.srcObject;
    if (!(stream instanceof MediaStream)) return { live: false, peak: 0 };
    const context = new AudioContext();
    await context.resume();
    const source = context.createMediaStreamSource(stream),
      analyser = context.createAnalyser();
    source.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let peak = 0;
    for (let i = 0; i < 40; i++) {
      analyser.getFloatTimeDomainData(samples);
      peak = Math.max(peak, ...samples.map(Math.abs));
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    source.disconnect();
    await context.close();
    return {
      live: stream
        .getAudioTracks()
        .some((track) => track.readyState === "live"),
      peak,
    };
  });
}
test.afterEach(async () => {
  for (const id of users.splice(0)) await admin.auth.admin.deleteUser(id);
});
test("two isolated sessions exchange live audio, mute, end, report/block, waitlist and cannot be impersonated", async ({
  browser,
}) => {
  const a = await learner(browser),
    b = await learner(browser);
  try {
    await join(a.page);
    await expect(
      a.page.getByRole("heading", {
        name: "Suhbatdosh qidirilyapti",
        exact: true,
      }),
    ).toBeVisible();
    await join(b.page);
    await expect(
      a.page.getByRole("status").filter({ hasText: "Ovoz ulandi" }),
    ).toBeVisible({ timeout: 30000 });
    await expect(
      b.page.getByRole("status").filter({ hasText: "Ovoz ulandi" }),
    ).toBeVisible({ timeout: 30000 });
    const [receivedA, receivedB] = await Promise.all([
      receivedAudio(a.page),
      receivedAudio(b.page),
    ]);
    expect(receivedA.live).toBe(true);
    expect(receivedB.live).toBe(true);
    expect(receivedA.peak).toBeGreaterThan(0.001);
    expect(receivedB.peak).toBeGreaterThan(0.001);
    await a.page
      .getByRole("button", { name: "Mikrofonni o‘chirish", exact: true })
      .click();
    await expect(
      a.page.getByRole("button", { name: "Mikrofonni yoqish", exact: true }),
    ).toBeVisible();
    await a.page
      .getByRole("button", { name: "Mikrofonni yoqish", exact: true })
      .click();
    const session = (
      await admin
        .from("speak_sessions")
        .select("id")
        .eq("user_a", a.id)
        .is("ended_at", null)
        .single()
    ).data!.id as string;
    // An authenticated third learner still cannot forge session membership.
    const c = await learner(browser);
    const forged = await c.page.request.post("/api/speak", {
      headers: { Origin: "http://localhost:3015" },
      data: { action: "report", session_id: session, reason: "abuse" },
    });
    expect(forged.status()).toBe(403);
    await c.context.close();
    await a.page
      .getByRole("button", { name: "Shikoyat qilish", exact: true })
      .click();
    await a.page
      .getByRole("button", { name: "Haqorat yoki bezovta qilish", exact: true })
      .click();
    await expect(
      a.page.getByRole("heading", { name: "Suhbat yakunlandi", exact: true }),
    ).toBeVisible();
    await expect(
      b.page.getByRole("heading", { name: "Suhbat yakunlandi", exact: true }),
    ).toBeVisible({ timeout: 15000 });
    expect(
      (await admin.from("speak_reports").select("id").eq("session_id", session))
        .data,
    ).toHaveLength(1);
    expect(
      (
        await admin
          .from("speak_blocks")
          .select("user_id")
          .eq("user_id", a.id)
          .eq("blocked_id", b.id)
      ).data,
    ).toHaveLength(1);
    await a.page
      .getByLabel(
        "AI Repetitor haqidagi yangilik uchun hisobimni kutish ro‘yxatiga qo‘shishga roziman.",
      )
      .check();
    await a.page
      .getByRole("button", { name: "Xabar bering", exact: true })
      .click();
    await expect(
      a.page.getByText(
        "Kutish ro‘yxatidasiz. Xabar yuborish hali yoqilmagan.",
        { exact: true },
      ),
    ).toBeVisible();
    await a.page.reload();
    await expect(
      a.page.getByRole("button", { name: "Ro‘yxatdan chiqish", exact: true }),
    ).toBeVisible();
    await a.page
      .getByRole("button", { name: "Ro‘yxatdan chiqish", exact: true })
      .click();
    const state = await b.page.request.post("/api/speak", {
      headers: { Origin: "http://localhost:3015" },
      data: { action: "state" },
    });
    const body: unknown = await state.json();
    expect(JSON.stringify(body)).not.toContain(a.id);
    console.log(
      JSON.stringify({
        liveAudio: { a: receivedA, b: receivedB },
        muting: true,
        reportBlock: true,
        waitlistRoundtrip: true,
      }),
    );
  } finally {
    await a.context.close();
    await b.context.close();
  }
});

test("denied microphone never enters a queue; guest, age and origin gates fail closed", async ({
  browser,
  request,
}) => {
  const guest = await request.post("/api/speak", {
    headers: { Origin: "http://localhost:3015" },
    data: { action: "join", level: "A1", adult: true },
  });
  expect(guest.status()).toBe(401);
  const a = await learner(browser);
  try {
    const age = await a.page.request.post("/api/speak", {
      headers: { Origin: "http://localhost:3015" },
      data: { action: "join", level: "A1", adult: false },
    });
    expect(age.status()).toBe(400);
    const origin = await a.page.request.post("/api/speak", {
      headers: { Origin: "https://other.invalid" },
      data: { action: "join", level: "A1", adult: true },
    });
    expect(origin.status()).toBe(403);
    await a.page.addInitScript(() => {
      Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
        value: () =>
          Promise.reject(new DOMException("Denied", "NotAllowedError")),
      });
    });
    await a.page.reload();
    await join(a.page);
    await expect(a.page.getByRole("main").getByRole("alert")).toContainText(
      "Mikrofon ruxsati berilmadi",
    );
    expect(
      (await admin.from("speak_queue").select("user_id").eq("user_id", a.id))
        .data,
    ).toHaveLength(0);
  } finally {
    await a.context.close();
  }
});

test("leaving the screen cancels waiting and a network interruption can reconnect before server expiry", async ({
  browser,
}) => {
  const a = await learner(browser),
    b = await learner(browser);
  try {
    await join(a.page);
    await expect(
      a.page.getByText("Suhbatdosh qidirilyapti", { exact: true }),
    ).toBeVisible();
    await a.page.getByRole("link", { name: "O‘rganish", exact: true }).click();
    await expect
      .poll(
        async () =>
          (
            await admin
              .from("speak_queue")
              .select("user_id")
              .eq("user_id", a.id)
          ).data?.length,
      )
      .toBe(0);
    await a.page.goto("/speak");
    await join(a.page);
    await join(b.page);
    await expect(
      a.page.getByRole("status").filter({ hasText: "Ovoz ulandi" }),
    ).toBeVisible({ timeout: 30000 });
    await expect(
      b.page.getByRole("status").filter({ hasText: "Ovoz ulandi" }),
    ).toBeVisible({ timeout: 30000 });
    await a.context.setOffline(true);
    await expect(a.page.getByRole("main").getByRole("alert")).toContainText(
      "Ulanishda xato",
      {
        timeout: 20000,
      },
    );
    await a.context.setOffline(false);
    // Keep a genuine media sample as the reconnection assertion, rather than a UI-only badge.
    await expect
      .poll(
        async () => {
          const received = await receivedAudio(a.page);
          return received.live && received.peak > 0.001;
        },
        { timeout: 30000 },
      )
      .toBe(true);
    await admin
      .from("speak_sessions")
      .update({ ends_at: new Date(Date.now() - 1000).toISOString() })
      .eq("user_a", a.id)
      .is("ended_at", null);
    await expect(
      b.page.getByRole("heading", { name: "Suhbat yakunlandi", exact: true }),
    ).toBeVisible({ timeout: 20000 });
    await expect(
      a.page.getByRole("heading", { name: "Suhbat yakunlandi", exact: true }),
    ).toBeVisible({ timeout: 20000 });
  } finally {
    await a.context.close();
    await b.context.close();
  }
});
