import { describe, expect, it } from "vitest";
import { authorizationInput, botCodeSchema, botUpdateSchema, codeDigest, constantEqual, deliveryCode, digest, opaque, pkce } from "../lib/auth/bot-code";
const callback = "https://project.supabase.co/auth/v1/callback";
const pepper = "test-only-pepper-not-a-real-credential";
function query() { return new URLSearchParams({ client_id: "test-client", redirect_uri: callback, response_type: "code", scope: "openid profile", state: "test-state-long-enough", nonce: "test-nonce", code_challenge: pkce("a".repeat(43)), code_challenge_method: "S256" }); }
describe("browser-bound bot login primitives", () => {
  it("uses unpredictable 256-bit transaction and browser secrets", () => { const a = opaque(), b = opaque(); expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/); expect(a).not.toBe(b); expect(digest(a)).not.toBe(a); });
  it("delivers a six-digit code consistently for Telegram retries", () => { const code = deliveryCode(pepper, "tx", "123", 1); expect(code).toMatch(/^\d{6}$/); expect(deliveryCode(pepper, "tx", "123", 1)).toBe(code); });
  it("binds the stored code digest to its browser transaction", () => { expect(codeDigest(pepper, "a", "123456")).not.toBe(codeDigest(pepper, "b", "123456")); expect(codeDigest(pepper, "a", "123456")).not.toContain("123456"); });
  it("compares exact credentials and rejects different lengths", () => { expect(constantEqual("abc", "abc")).toBe(true); expect(constantEqual("abc", "abd")).toBe(false); expect(constantEqual("abc", "ab")).toBe(false); });
  it.each(["12345", "1234567", " 123456", "12345a", "１２３４５６"])("rejects malformed code %s", value => expect(botCodeSchema.safeParse(value).success).toBe(false));
  it("retains OIDC state and nonce without modifying them", () => { expect(authorizationInput(query(), "test-client", callback)).toMatchObject({ state: "test-state-long-enough", nonce: "test-nonce" }); });
  it.each(["client_id", "redirect_uri", "state", "nonce", "code_challenge", "response_type"])("rejects duplicate %s", key => { const q = query(); q.append(key, q.get(key)!); expect(() => authorizationInput(q, "test-client", callback)).toThrow(); });
  it.each([["redirect_uri", "https://evil.example/callback"], ["client_id", "attacker"], ["response_type", "token"], ["code_challenge_method", "plain"], ["scope", "openid phone"], ["scope", "profile"]])("rejects unauthorized %s=%s", (key, value) => { const q = query(); q.set(key, value); expect(() => authorizationInput(q, "test-client", callback)).toThrow(); });
  it("rejects group and bot-originated login messages", () => {
    for (const [type, is_bot] of [["group", false], ["private", true]] as const) expect(botUpdateSchema.safeParse({ update_id: 1, message: { text: "/start test", chat: { id: 123, type }, from: { id: 123, first_name: "Fixture", is_bot } } }).success).toBe(false);
  });
});
