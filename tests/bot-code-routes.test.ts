import { beforeEach, expect, it, vi } from "vitest";
const f = vi.hoisted(() => ({
  rpc: vi.fn(),
  fetch: vi.fn(),
  allowed: true,
  browser: true,
  cookie: vi.fn(),
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: f.cookie }) }));
vi.mock("../lib/auth/http", () => ({
  sameOrigin: (r: Request) => r.headers.get("origin") === "https://app.example",
  rateLimit: async () => f.allowed,
  appOrigin: () => "https://app.example",
}));
vi.mock("../lib/supabase/admin", () => ({
  createAdmin: () => ({ rpc: f.rpc }),
}));
vi.mock("../lib/auth/bot-server", () => ({
  botConfig: () => ({
    webhook: "test-webhook-secret",
    pepper: "test-pepper",
    token: "test-token",
    clientId: "test-client",
    clientSecret: "test-client-secret",
    callback: "https://db.example/auth/v1/callback",
    issuer: "https://app.example/auth/telegram/oidc",
  }),
  botCookie: "bot-cookie",
  noStore: { "Cache-Control": "no-store" },
  limitedBody: async (r: Request) => r.text(),
  browserTransaction: async () =>
    f.browser ? { id: "a".repeat(43), browser: "b".repeat(43) } : null,
  identityToken: () => "signed-test-id-token",
}));
import { POST as verify } from "../app/auth/telegram/verify/route";
import { POST as token } from "../app/auth/telegram/oidc/token/route";
import { POST as webhook } from "../app/auth/telegram/webhook/route";
function codeRequest(code = "123456", origin = "https://app.example") {
  return new Request("https://app.example/auth/telegram/verify", {
    method: "POST",
    headers: { origin },
    body: JSON.stringify({ code }),
  });
}
function tokenRequest(extra: Record<string, string> = {}) {
  return new Request("https://app.example/auth/telegram/oidc/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from("test-client:test-client-secret").toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: "c".repeat(43),
      code_verifier: "v".repeat(43),
      redirect_uri: "https://db.example/auth/v1/callback",
      ...extra,
    }),
  });
}
function update(
  secret = "test-webhook-secret",
  type = "private",
  chat = 123,
  from = 123,
  text = "/start " + "a".repeat(43),
) {
  return new Request("https://app.example/auth/telegram/webhook", {
    method: "POST",
    headers: { "x-telegram-bot-api-secret-token": secret },
    body: JSON.stringify({
      update_id: 1,
      message: {
        text,
        chat: { id: chat, type },
        from: { id: from, is_bot: false, first_name: "Fixture" },
      },
    }),
  });
}
beforeEach(() => {
  vi.clearAllMocks();
  f.allowed = true;
  f.browser = true;
  vi.stubGlobal("fetch", f.fetch);
  f.fetch.mockResolvedValue(new Response('{"ok":true}'));
});
it("rejects cross-origin OTP submission before touching state", async () => {
  expect(
    (await verify(codeRequest("123456", "https://evil.example"))).status,
  ).toBe(403);
  expect(f.rpc).not.toHaveBeenCalled();
});
it("rejects missing browser state, malformed codes, and rate limits", async () => {
  f.browser = false;
  expect((await verify(codeRequest())).status).toBe(400);
  f.browser = true;
  expect((await verify(codeRequest("abc"))).status).toBe(400);
  f.allowed = false;
  expect((await verify(codeRequest())).status).toBe(400);
  expect(f.rpc).not.toHaveBeenCalled();
});
it("uses only the configured callback and returned OIDC state", async () => {
  f.rpc.mockResolvedValue({ data: "server-state", error: null });
  const r = await verify(codeRequest());
  const body = await r.json();
  const u = new URL(body.url);
  expect(u.origin + u.pathname).toBe("https://db.example/auth/v1/callback");
  expect(u.searchParams.get("state")).toBe("server-state");
  expect(f.rpc.mock.calls[0][1]).toMatchObject({ p_id: "a".repeat(43) });
  expect(JSON.stringify(f.rpc.mock.calls)).not.toContain("123456");
});
it("finishes enrollment without minting an OAuth authorization response", async () => {
  f.rpc.mockResolvedValue({ data: "enrolled", error: null });
  expect(await (await verify(codeRequest())).json()).toEqual({
    url: "https://app.example/login?bot=connected",
  });
});
it("does not redirect on a wrong or already-consumed OTP", async () => {
  f.rpc.mockResolvedValue({ data: null, error: null });
  expect((await verify(codeRequest())).status).toBe(400);
  expect(f.cookie).not.toHaveBeenCalled();
});
it("authenticates token exchange clients before consuming a grant", async () => {
  const r = tokenRequest();
  r.headers.set(
    "Authorization",
    "Basic " + Buffer.from("test-client:wrong").toString("base64"),
  );
  expect((await token(r)).status).toBe(401);
  expect(f.rpc).not.toHaveBeenCalled();
});
it.each<Record<string, string>>([
  { redirect_uri: "https://evil.example" },
  { code_verifier: "short" },
  { grant_type: "password" },
])("refuses invalid exchange %o", async (extra) => {
  expect((await token(tokenRequest(extra))).status).toBe(400);
  expect(f.rpc).not.toHaveBeenCalled();
});
it("requires a valid database grant and forwards claims into the signed ID token", async () => {
  f.rpc.mockResolvedValue({
    data: {
      sub: "preserved-subject",
      name: "Fixture",
      id: "123",
      nonce: "nonce",
    },
    error: null,
  });
  const r = await token(tokenRequest());
  expect(r.status).toBe(200);
  expect((await r.json()).id_token).toBe("signed-test-id-token");
  expect(r.headers.get("cache-control")).toBe("no-store");
});
it("rejects a forged Telegram webhook before any database or message operation", async () => {
  expect((await webhook(update("forged"))).status).toBe(401);
  expect(f.rpc).not.toHaveBeenCalled();
  expect(f.fetch).not.toHaveBeenCalled();
});
it("ignores group and mismatched-sender messages", async () => {
  await webhook(update("test-webhook-secret", "group"));
  await webhook(update("test-webhook-secret", "private", 456, 123));
  expect(f.rpc).not.toHaveBeenCalled();
  expect(f.fetch).not.toHaveBeenCalled();
});
it("sends a protected code only after the transaction is claimed", async () => {
  f.rpc
    .mockResolvedValueOnce({ data: true })
    .mockResolvedValueOnce({ data: true });
  expect((await webhook(update())).status).toBe(200);
  expect(f.fetch).toHaveBeenCalledOnce();
  const payload = JSON.parse(f.fetch.mock.calls[0][1].body);
  expect(payload).toMatchObject({ chat_id: 123, protect_content: true });
  expect(payload.text).toMatch(/\b\d{6}\b/);
});
it("explains an unavailable transaction without disclosing a login code", async () => {
  f.rpc
    .mockResolvedValueOnce({ data: true })
    .mockResolvedValueOnce({ data: false });
  expect((await webhook(update())).status).toBe(200);
  expect(f.fetch).toHaveBeenCalledOnce();
  const payload = JSON.parse(f.fetch.mock.calls[0][1].body);
  expect(payload.text).toContain("Yangi kod hozir berilmadi");
  expect(payload.text).not.toMatch(/\b\d{6}\b/);
});
it("guides a direct bot visitor without issuing a browserless login code", async () => {
  f.rpc.mockResolvedValue({ data: true });
  expect(
    (
      await webhook(
        update("test-webhook-secret", "private", 123, 123, "/start"),
      )
    ).status,
  ).toBe(200);
  expect(f.rpc).toHaveBeenCalledTimes(2);
  expect(f.rpc.mock.calls[0][0]).toBe("consume_rate_limit");
  expect(f.rpc.mock.calls[1]).toEqual([
    "track_bot_start",
    expect.objectContaining({
      p_telegram_id: 123,
      p_command: "start",
      p_source: null,
    }),
  ]);
  const payload = JSON.parse(f.fetch.mock.calls[0][1].body);
  expect(payload.reply_markup.inline_keyboard[0][0].url).toBe(
    "https://app.example/login",
  );
  expect(payload.text).not.toMatch(/\b\d{6}\b/);
});
it("captures a start-link acquisition source and still greets normally", async () => {
  f.rpc.mockResolvedValue({ data: true });
  expect(
    (
      await webhook(
        update(
          "test-webhook-secret",
          "private",
          123,
          123,
          "/start src_germaniya_ketish",
        ),
      )
    ).status,
  ).toBe(200);
  expect(f.rpc.mock.calls[1]).toEqual([
    "track_bot_start",
    expect.objectContaining({
      p_source: "germaniya_ketish",
      p_command: "start",
    }),
  ]);
});
it("answers /help and /words commands with Mini App buttons", async () => {
  f.rpc.mockResolvedValue({ data: true });
  expect(
    (await webhook(update("test-webhook-secret", "private", 123, 123, "/help")))
      .status,
  ).toBe(200);
  expect(
    (
      await webhook(
        update("test-webhook-secret", "private", 123, 123, "/words"),
      )
    ).status,
  ).toBe(200);
  const helpPayload = JSON.parse(f.fetch.mock.calls[0][1].body);
  const wordsPayload = JSON.parse(f.fetch.mock.calls[1][1].body);
  expect(helpPayload.text).toContain("/words");
  expect(wordsPayload.reply_markup.inline_keyboard[0][0].web_app.url).toBe(
    "https://app.example/words",
  );
});
it("appends a one-tap goal prompt to /start for a visitor with no goal yet", async () => {
  f.rpc.mockImplementation((name: string) =>
    Promise.resolve(
      name === "track_bot_start" ? { data: { goal: null } } : { data: true },
    ),
  );
  expect(
    (
      await webhook(
        update("test-webhook-secret", "private", 123, 123, "/start"),
      )
    ).status,
  ).toBe(200);
  const payload = JSON.parse(f.fetch.mock.calls[0][1].body);
  const lastRow =
    payload.reply_markup.inline_keyboard[
      payload.reply_markup.inline_keyboard.length - 1
    ];
  expect(
    lastRow.map((b: { callback_data: string }) => b.callback_data),
  ).toEqual(["goal:ausbildung", "goal:viza", "goal:imtihon"]);
});
it("skips the goal prompt once a goal is already recorded", async () => {
  f.rpc.mockImplementation((name: string) =>
    Promise.resolve(
      name === "track_bot_start" ? { data: { goal: "viza" } } : { data: true },
    ),
  );
  await webhook(update("test-webhook-secret", "private", 123, 123, "/start"));
  const payload = JSON.parse(f.fetch.mock.calls[0][1].body);
  expect(JSON.stringify(payload.reply_markup.inline_keyboard)).not.toContain(
    "goal:",
  );
});
it("still greets a visitor normally when bot_users tracking is unavailable", async () => {
  f.rpc.mockImplementation((name: string) =>
    name === "track_bot_start"
      ? Promise.reject(new Error('relation "bot_users" does not exist'))
      : Promise.resolve({ data: true }),
  );
  expect(
    (
      await webhook(
        update("test-webhook-secret", "private", 123, 123, "/start"),
      )
    ).status,
  ).toBe(200);
  const payload = JSON.parse(f.fetch.mock.calls[0][1].body);
  expect(payload.reply_markup.inline_keyboard[0][0].url).toBe(
    "https://app.example/login",
  );
  expect(JSON.stringify(payload.reply_markup.inline_keyboard)).not.toContain(
    "goal:",
  );
});
function callbackUpdate(data: string, chat = 123, from = 123) {
  return new Request("https://app.example/auth/telegram/webhook", {
    method: "POST",
    headers: { "x-telegram-bot-api-secret-token": "test-webhook-secret" },
    body: JSON.stringify({
      update_id: 1,
      callback_query: {
        id: "cq1",
        data,
        from: { id: from, is_bot: false, first_name: "Fixture" },
        message: { chat: { id: chat, type: "private" } },
      },
    }),
  });
}
it("records the tapped goal and confirms it to the visitor", async () => {
  f.rpc.mockResolvedValue({ data: null });
  expect((await webhook(callbackUpdate("goal:viza"))).status).toBe(200);
  const goalCall = f.rpc.mock.calls.find((c) => c[0] === "set_bot_user_goal");
  expect(goalCall?.[1]).toEqual({ p_telegram_id: 123, p_goal: "viza" });
  const sendCall = f.fetch.mock.calls.find((c) =>
    String(c[0]).endsWith("/sendMessage"),
  );
  expect(JSON.parse(sendCall?.[1].body).text).toContain("Viza");
});
