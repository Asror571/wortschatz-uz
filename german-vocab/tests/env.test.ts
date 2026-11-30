import { describe, it, expect } from "vitest";
import { parsePublicEnv, parseServerEnv } from "../lib/env/schema";
describe("environment validation", () => {
  it("fails fast without Supabase config", () =>
    expect(() => parsePublicEnv({})).toThrow());
  it("rejects invalid URLs and short keys", () =>
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "bad",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "short",
      }),
    ).toThrow());
  it("does not return server secrets through public validation", () =>
    expect(
      parsePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-anon-key-for-testing",
        SUPABASE_SERVICE_ROLE_KEY: "secret",
      }),
    ).not.toHaveProperty("SUPABASE_SERVICE_ROLE_KEY"));
  it("allows absent future server integrations but rejects malformed supplied keys", () => {
    expect(parseServerEnv({})).toEqual({
      SPEAK_ENABLED: "false",
      AI_ENABLED: "false",
    });
    expect(() => parseServerEnv({ TELEGRAM_BOT_TOKEN: "bad" })).toThrow();
  });
});

it("fails startup for partially enabled authentication", () => {
  expect(() => parseServerEnv({ AUTH_GOOGLE_ENABLED: "true" })).toThrow();
  expect(() =>
    parseServerEnv({
      TELEGRAM_BOT_TOKEN: "test-token-long-enough-to-validate",
    }),
  ).toThrow();
  expect(
    parseServerEnv({
      AUTH_GOOGLE_ENABLED: "true",
      APP_URL: "http://localhost:3000",
      SUPABASE_SERVICE_ROLE_KEY: "server-key-long-enough-to-validate",
    }).AUTH_GOOGLE_ENABLED,
  ).toBe("true");
});

it("requires complete server configuration before enabling Telegram OIDC", () => {
  expect(() => parseServerEnv({ AUTH_TELEGRAM_ENABLED: "true" })).toThrow();
  expect(
    parseServerEnv({
      AUTH_TELEGRAM_ENABLED: "true",
      APP_URL: "https://app.example",
      SUPABASE_SERVICE_ROLE_KEY: "test-server-key-long-enough",
    }).AUTH_TELEGRAM_ENABLED,
  ).toBe("true");
});
