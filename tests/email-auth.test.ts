import { beforeEach, describe, expect, it, vi } from "vitest";
import { emailCredentials, readAuthJson } from "../lib/auth/email";
const f = vi.hoisted(() => ({ emailEnabled: true, allowed: true, user: null as { id: string } | null, signIn: vi.fn(), signUp: vi.fn(), rate: vi.fn() }));
vi.mock("../lib/env/server", () => ({ serverEnv: { get AUTH_EMAIL_ENABLED() { return f.emailEnabled ? "true" : "false"; } } }));
vi.mock("../lib/auth/http", () => ({
  sameOrigin: (r: Request) => r.headers.get("origin") === "https://app.example",
  appOrigin: () => "https://app.example",
  rateLimit: (...args: unknown[]) => { f.rate(...args); return Promise.resolve(f.allowed); },
  jsonError: (error: string, status: number) => Response.json({ error }, { status }),
}));
vi.mock("../lib/supabase/server", () => ({ createClient: async () => ({ auth: {
  getUser: async () => ({ data: { user: f.user } }), signInWithPassword: f.signIn, signUp: f.signUp,
} }) }));
import { POST } from "../app/auth/email/route";
const credentials = { intent: "login", email: "user@example.com", password: "  keep spaces  " };
function request(body: unknown = credentials, origin = "https://app.example") {
  return new Request("https://app.example/auth/email", { method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(body) });
}
beforeEach(() => { vi.clearAllMocks(); f.emailEnabled = true; f.allowed = true; f.user = null; f.signIn.mockResolvedValue({ data: { session: { access_token: "must-not-leak" } }, error: null }); f.signUp.mockResolvedValue({ data: { session: null }, error: null }); });
describe("email server boundary", () => {
  it("rejects cross-origin requests without authenticating", async () => { expect((await POST(request(credentials, "https://evil.example"))).status).toBe(403); expect(f.signIn).not.toHaveBeenCalled(); });
  it("limits requests before parsing or authenticating", async () => { f.allowed = false; expect((await POST(request())).status).toBe(429); expect(f.signIn).not.toHaveBeenCalled(); });
  it("validates intent, email, bounds and unknown keys", async () => { for (const body of [{...credentials,email:"bad"},{...credentials,intent:"delete"},{...credentials,admin:true},{...credentials,intent:"register",password:"short"}]) expect((await POST(request(body))).status).toBe(400); expect(f.signIn).not.toHaveBeenCalled(); });
  it("preserves password bytes and never returns tokens", async () => { const r=await POST(request()); expect(r.status).toBe(200); expect(f.signIn).toHaveBeenCalledWith({email:credentials.email,password:credentials.password}); expect(await r.json()).toEqual({status:"signedIn"}); expect(r.headers.get("cache-control")).toBe("no-store"); });
  it("hashes the account rate-limit key, without leaking email/password", async () => { await POST(request()); const key=String(f.rate.mock.calls[1][1]); expect(key).toMatch(/^email-account:[a-f0-9]{64}$/); expect(key).not.toContain(credentials.email); });
  it("never switches an already authenticated account", async () => { f.user={id:"original"}; expect((await POST(request())).status).toBe(409); expect(f.signIn).not.toHaveBeenCalled(); expect(f.signUp).not.toHaveBeenCalled(); });
  it("registers through Supabase with a fixed confirmation callback", async () => { const r=await POST(request({...credentials,intent:"register"})); expect(f.signUp).toHaveBeenCalledWith({email:credentials.email,password:credentials.password,options:{emailRedirectTo:"https://app.example/auth/callback"}}); expect(await r.json()).toEqual({status:"confirmation"}); });
  it("obscures provider error details", async () => { f.signIn.mockResolvedValue({error:{message:"private provider detail"}}); expect(await (await POST(request())).json()).toEqual({error:"credentials"}); });
  it("rejects malformed and chunked oversized payloads", async () => { const r=new Request("https://app.example/auth/email",{method:"POST",headers:{origin:"https://app.example","content-type":"application/json"},body:"{"}); expect((await POST(r)).status).toBe(400); await expect(readAuthJson(request({data:"x".repeat(5000)}))).rejects.toThrow("body"); expect(f.signIn).not.toHaveBeenCalled(); });
  it("rejects non-JSON bodies", async () => { await expect(readAuthJson(new Request("https://app.example",{method:"POST",body:"email=user@example.com"}))).rejects.toThrow(); });
  it("requires a registration password but permits existing short login passwords", () => { expect(emailCredentials.safeParse({...credentials,password:"old"}).success).toBe(true); expect(emailCredentials.safeParse({...credentials,intent:"register",password:"old"}).success).toBe(false); });
});

it("does not offer registration without a configured email service", async () => { f.emailEnabled = false; expect((await POST(request({...credentials,intent:"register"}))).status).toBe(503); expect(f.signUp).not.toHaveBeenCalled(); });
