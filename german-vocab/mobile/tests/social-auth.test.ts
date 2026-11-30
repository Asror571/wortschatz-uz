import { beforeEach, describe, expect, it, vi } from "vitest";
const f = vi.hoisted(() => ({
  values: new Map<string, string>(), user: null as { id: string } | null,
  exchange: vi.fn(), signIn: vi.fn(), link: vi.fn(), signOut: vi.fn(), browser: vi.fn(),
}));
vi.mock("../node_modules/expo-constants/build/Constants.js", () => ({ default: { executionEnvironment: "standalone" }, ExecutionEnvironment: { StoreClient: "storeClient" } }));
vi.mock("../node_modules/expo-web-browser/build/WebBrowser.js", () => ({ maybeCompleteAuthSession: vi.fn(), openAuthSessionAsync: f.browser }));
vi.mock("../node_modules/expo-secure-store/build/SecureStore.js", () => ({
  getItemAsync: async (key: string) => f.values.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => { f.values.set(key, value); },
  deleteItemAsync: async (key: string) => { f.values.delete(key); },
}));
vi.mock("../src/lib/env", () => ({ mobileEnv: { api: "https://app.example" } }));
vi.mock("../src/lib/auth-client", () => ({ nativeOAuthUrl: async (url: string) => url, nativeAuth: { auth: {
  getUser: async () => ({ data: { user: f.user }, error: null }),
  exchangeCodeForSession: f.exchange, signInWithOAuth: f.signIn, linkIdentity: f.link, signOut: f.signOut,
} } }));
const uid = "c5d9fe91-aeaa-4a6f-bc31-f1ee27d9795f";
const callback = "wortschatz://auth/callback?code=pkce-code";
const pendingKey = "wortschatz.social.pending.v1";
beforeEach(() => {
  vi.resetModules(); vi.clearAllMocks(); f.values.clear(); f.user = null;
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ google: true, telegram: true })));
  f.exchange.mockResolvedValue({ data: { user: { id: uid } }, error: null });
  f.signIn.mockResolvedValue({ data: { url: "https://project.supabase.co/auth/v1/authorize", flowId: "bound_flow_12345" }, error: null });
  f.link.mockResolvedValue({ data: { url: "https://project.supabase.co/auth/v1/authorize", flowId: "bound_flow_12345" }, error: null });
  f.browser.mockResolvedValue({ type: "success", url: callback });
});
describe("native social authentication", () => {
  it("uses PKCE code exchange rather than accepting URL bearer tokens", async () => {
    const { startSocialAuth } = await import("../src/lib/social-auth");
    expect(await startSocialAuth("google", "login")).toBe(true);
    expect(f.signIn).toHaveBeenCalledWith({ provider: "google", options: { redirectTo: "wortschatz://auth/callback", skipBrowserRedirect: true } });
    expect(f.exchange).toHaveBeenCalledWith("pkce-code", { flowId: "bound_flow_12345" });
    expect(f.values.has(pendingKey)).toBe(false);
  });
  it("links Telegram to the signed-in user and keeps the same account", async () => {
    f.user = { id: uid };
    const { startSocialAuth } = await import("../src/lib/social-auth");
    expect(await startSocialAuth("telegram", "link")).toBe(true);
    expect(f.link).toHaveBeenCalledWith(expect.objectContaining({ provider: "custom:telegram" }));
    expect(f.signIn).not.toHaveBeenCalled(); expect(f.signOut).not.toHaveBeenCalled();
  });
  it("rejects account substitution during linking", async () => {
    f.user = { id: uid };
    f.exchange.mockResolvedValue({ data: { user: { id: "another-user" } }, error: null });
    const { startSocialAuth } = await import("../src/lib/social-auth");
    await expect(startSocialAuth("telegram", "link")).rejects.toThrow("identity");
    expect(f.signOut).toHaveBeenCalledWith({ scope: "local" });
  });
  it("does not substitute an existing account with an ordinary sign-in", async () => {
    f.user = { id: uid };
    const { startSocialAuth } = await import("../src/lib/social-auth");
    await expect(startSocialAuth("google", "login")).rejects.toThrow("already_signed_in");
    expect(f.signIn).not.toHaveBeenCalled();
  });
  it("handles cancellation without exchanging or retaining pending state", async () => {
    f.browser.mockResolvedValue({ type: "cancel" });
    const { startSocialAuth } = await import("../src/lib/social-auth");
    expect(await startSocialAuth("google", "login")).toBe(false);
    expect(f.exchange).not.toHaveBeenCalled(); expect(f.values.has(pendingKey)).toBe(false);
  });
  it("rejects callbacks without an initiated flow or an expired pending flow", async () => {
    const { finishSocialAuth } = await import("../src/lib/social-auth");
    await expect(finishSocialAuth(callback)).rejects.toThrow();
    f.values.set(pendingKey, JSON.stringify({ at: Date.now() - 601_000, user: null }));
    await expect(finishSocialAuth(callback)).rejects.toThrow("expired");
    expect(f.exchange).not.toHaveBeenCalled();
  });
  it("deduplicates warm-return and cold callback exchanges", async () => {
    f.values.set(pendingKey, JSON.stringify({ at: Date.now(), user: uid }));
    const { finishSocialAuth } = await import("../src/lib/social-auth");
    await Promise.all([finishSocialAuth(callback), finishSocialAuth(callback)]);
    await finishSocialAuth(callback);
    expect(f.exchange).toHaveBeenCalledTimes(1);
  });
  it("does not exchange an injected callback URL", async () => {
    const { finishSocialAuth } = await import("../src/lib/social-auth");
    await expect(finishSocialAuth("https://evil.example?code=a")).rejects.toThrow();
    expect(f.exchange).not.toHaveBeenCalled();
  });
  it("fails closed when the server has not enabled a provider", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ google: false, telegram: false })));
    const { startSocialAuth } = await import("../src/lib/social-auth");
    await expect(startSocialAuth("google", "login")).rejects.toThrow("unavailable");
    expect(f.browser).not.toHaveBeenCalled();
  });
});
