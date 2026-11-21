import { beforeEach, describe, expect, it, vi } from "vitest";
const f = vi.hoisted(() => ({
  user: null as { id: string } | null, enabled: true, allowed: true,
  signIn: vi.fn(), link: vi.fn(), setCookie: vi.fn(), exchange: vi.fn(), signOut: vi.fn(),
  expected: undefined as string | undefined,
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: f.setCookie, get: () => f.expected ? { value: f.expected } : undefined }) }));
vi.mock("../lib/auth/providers", () => ({ enabledProviders: () => ({ google: f.enabled, telegram: f.enabled }) }));
vi.mock("../lib/auth/http", () => ({
  sameOrigin: (r: Request) => r.headers.get("origin") === "https://app.example",
  appOrigin: () => "https://app.example", rateLimit: async () => f.allowed,
  jsonError: (error: string, status: number) => Response.json({ error }, { status }),
}));
vi.mock("../lib/supabase/server", () => ({ createClient: async () => ({ auth: {
  getUser: async () => ({ data: { user: f.user }, error: null }),
  signInWithOAuth: f.signIn, linkIdentity: f.link, exchangeCodeForSession: f.exchange, signOut: f.signOut,
} }) }));
import { POST } from "../app/auth/social/[provider]/route";
import { GET as callback } from "../app/auth/callback/route";
const uid = "c5d9fe91-aeaa-4a6f-bc31-f1ee27d9795f";
function start(provider = "google", intent = "login", origin = "https://app.example") {
  return POST(new Request("https://app.example/auth/social/" + provider, {
    method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify({ intent }),
  }), { params: Promise.resolve({ provider }) });
}
beforeEach(() => {
  vi.clearAllMocks(); f.user = null; f.enabled = true; f.allowed = true; f.expected = undefined;
  const result = { data: { url: "https://project.supabase.co/auth/v1/authorize" }, error: null };
  f.signIn.mockResolvedValue(result); f.link.mockResolvedValue(result);
  f.exchange.mockResolvedValue({ data: { user: { id: uid } }, error: null });
});
describe("social start security", () => {
  it("rejects cross-origin starts before creating auth state", async () => {
    expect((await start("google", "login", "https://evil.example")).status).toBe(403);
    expect(f.signIn).not.toHaveBeenCalled();
  });
  it("fails closed for unavailable and unknown providers", async () => {
    expect((await start("unknown")).status).toBe(404); f.enabled = false;
    expect((await start()).status).toBe(503); expect(f.signIn).not.toHaveBeenCalled();
  });
  it("rejects malformed intent and enforces rate limits", async () => {
    expect((await start("google", "merge-other-user")).status).toBe(400);
    f.allowed = false; expect((await start()).status).toBe(429);
  });
  it("requires a verified existing account for linking", async () => {
    expect((await start("telegram", "link")).status).toBe(401); expect(f.link).not.toHaveBeenCalled();
  });
  it("does not replace a signed-in account by an ordinary login", async () => {
    f.user = { id: uid }; expect((await start()).status).toBe(409); expect(f.signIn).not.toHaveBeenCalled();
  });
  it("links Telegram to the current Supabase user, not a generated email account", async () => {
    f.user = { id: uid }; expect((await start("telegram", "link")).status).toBe(200);
    expect(f.link).toHaveBeenCalledWith({ provider: "custom:telegram", options: { redirectTo: "https://app.example/auth/callback", skipBrowserRedirect: true } });
    expect(f.signIn).not.toHaveBeenCalled();
    expect(f.setCookie).toHaveBeenCalledWith("auth-link-user", uid, expect.objectContaining({ httpOnly: true, secure: true, sameSite: "lax", path: "/auth/callback" }));
  });
  it("surfaces an already-used provider identity without merging or creating accounts", async () => {
    f.user = { id: uid }; f.link.mockResolvedValue({ data: { url: null }, error: { code: "identity_already_exists" } });
    expect((await start("telegram", "link")).status).toBe(400); expect(f.signIn).not.toHaveBeenCalled();
  });
});
describe("PKCE callback", () => {
  it("rejects provider denial and duplicate code without exchanging", async () => {
    for (const query of ["?error=access_denied", "?code=a&code=b"]) {
      expect((await callback(new Request("https://app.example/auth/callback" + query))).headers.get("location")).toContain("/login?error=auth");
    }
    expect(f.exchange).not.toHaveBeenCalled();
  });
  it("keeps the same user after linking and consumes the binding cookie", async () => {
    f.expected = uid;
    expect((await callback(new Request("https://app.example/auth/callback?code=pkce"))).headers.get("location")).toBe("https://app.example/auth/complete");
    expect(f.setCookie).toHaveBeenCalledWith("auth-link-user", "", { path: "/auth/callback", maxAge: 0 });
  });
  it("rejects a switched account at callback", async () => {
    f.expected = "different-account";
    expect((await callback(new Request("https://app.example/auth/callback?code=pkce"))).headers.get("location")).toContain("/login?error=auth");
    expect(f.signOut).toHaveBeenCalledWith({ scope: "local" });
  });
});
