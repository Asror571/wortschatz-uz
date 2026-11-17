import { describe, it, expect } from "vitest";
import { createHash, createHmac } from "node:crypto";
import { verifyTelegram, safeNext } from "../lib/auth/telegram";
const token = "test-bot-token-not-a-real-secret";
function signed(values: Record<string, string>) {
  const check = Object.entries(values)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  return {
    ...values,
    hash: createHmac("sha256", createHash("sha256").update(token).digest())
      .update(check)
      .digest("hex"),
  };
}
describe("Telegram Login verification", () => {
  const now = new Date("2026-11-16T10:00:00Z");
  const values = {
    id: "1234567",
    first_name: "Test",
    auth_date: String(now.getTime() / 1000),
  };
  it("verifies an official SHA256/HMAC-shaped payload", () =>
    expect(verifyTelegram(signed(values), token, now).id).toBe("1234567"));
  it("rejects tampering, wrong bot tokens, malformed hashes and unknown signed fields", () => {
    expect(() =>
      verifyTelegram({ ...signed(values), first_name: "Tampered" }, token, now),
    ).toThrow();
    expect(() => verifyTelegram(signed(values), "wrong", now)).toThrow();
    expect(() =>
      verifyTelegram({ ...signed(values), hash: "00" }, token, now),
    ).toThrow();
    expect(() =>
      verifyTelegram(signed({ ...values, role: "admin" }), token, now),
    ).toThrow();
  });
  it("rejects stale and future payloads", () => {
    expect(() =>
      verifyTelegram(
        signed({ ...values, auth_date: String(now.getTime() / 1000 - 301) }),
        token,
        now,
      ),
    ).toThrow();
    expect(() =>
      verifyTelegram(
        signed({ ...values, auth_date: String(now.getTime() / 1000 + 31) }),
        token,
        now,
      ),
    ).toThrow();
  });
});
describe("safe redirect targets", () => {
  it.each([
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/\nexample.com",
    null,
  ])("rejects %s", (target) => expect(safeNext(target)).toBe("/"));
  it("accepts local paths", () =>
    expect(safeNext("/study?category=x")).toBe("/study?category=x"));
});
