import { describe, expect, it } from "vitest";
import { connectedProviders, nativeCallbackCode, providerId } from "../lib/auth/social";
describe("shared web/native identities", () => {
  it("uses the same issuer identifiers on both clients", () => {
    expect(providerId("google")).toBe("google");
    expect(providerId("telegram")).toBe("custom:telegram");
    expect(connectedProviders([{ provider: "email" }, { provider: "custom:telegram" }])).toEqual({ google: false, telegram: true });
    expect(connectedProviders([{ provider: "telegram" }]).telegram).toBe(false);
  });
  it("accepts only an app PKCE code", () => {
    expect(nativeCallbackCode("wortschatz://auth/callback?code=valid-code")).toBe("valid-code");
  });
  it.each([
    "https://evil.example/auth/callback?code=a", "wortschatz://evil/callback?code=a",
    "wortschatz://auth/other?code=a", "wortschatz://auth:33/callback?code=a",
    "wortschatz://user@auth/callback?code=a", "wortschatz://auth/callback?code=",
    "wortschatz://auth/callback?code=a&code=b", "wortschatz://auth/callback?code=a&next=https://evil.example",
    "wortschatz://auth/callback#error=denied", "wortschatz://auth/callback?code=a#access_token=secret",
    "wortschatz://auth/callback?access_token=secret&refresh_token=secret",
  ])("rejects callback injection %s", (url) => expect(() => nativeCallbackCode(url)).toThrow());
});
