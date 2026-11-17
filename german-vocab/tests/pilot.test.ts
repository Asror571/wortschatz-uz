import { afterEach, it, expect, vi } from "vitest";
const config = vi.hoisted(() => ({
  LOCAL_PILOT_ENABLED: "true",
  APP_URL: "http://localhost:3001",
  url: "http://127.0.0.1:54321",
}));
vi.mock("server-only", () => ({}));
vi.mock("../lib/env/server", () => ({ serverEnv: config }));
vi.mock("../lib/env/public", () => ({
  publicEnv: {
    get NEXT_PUBLIC_SUPABASE_URL() {
      return config.url;
    },
  },
}));
import { localPilotEnabled } from "../lib/pilot/config";
afterEach(() => {
  vi.unstubAllEnvs();
  config.LOCAL_PILOT_ENABLED = "true";
  config.APP_URL = "http://localhost:3001";
  config.url = "http://127.0.0.1:54321";
});
it("only enables the owner-selected development pilot on loopback", () => {
  expect(localPilotEnabled()).toBe(true);
  config.LOCAL_PILOT_ENABLED = "false";
  expect(localPilotEnabled()).toBe(false);
});
it("is disabled in production even with a localhost URL", () => {
  vi.stubEnv("NODE_ENV", "production");
  expect(localPilotEnabled()).toBe(false);
});
it("refuses remote database or application origins", () => {
  config.url = "https://example.supabase.co";
  expect(localPilotEnabled()).toBe(false);
  config.url = "http://localhost:54321";
  config.APP_URL = "https://example.com";
  expect(localPilotEnabled()).toBe(false);
});

import { sameOrigin } from "../lib/auth/http";
it("supports equivalent local hostnames only at the configured development port", () => {
  expect(
    sameOrigin(
      new Request("http://127.0.0.1:3001/api/learn/review", {
        headers: { Origin: "http://127.0.0.1:3001" },
      }),
    ),
  ).toBe(true);
  expect(
    sameOrigin(
      new Request("http://127.0.0.1:3001/api/learn/review", {
        headers: { Origin: "http://127.0.0.1:3002" },
      }),
    ),
  ).toBe(false);
  expect(
    sameOrigin(
      new Request("http://127.0.0.1:3001/api/learn/review", {
        headers: { Origin: "https://attacker.invalid" },
      }),
    ),
  ).toBe(false);
  vi.stubEnv("NODE_ENV", "production");
  expect(
    sameOrigin(
      new Request("http://127.0.0.1:3001/api/learn/review", {
        headers: { Origin: "http://127.0.0.1:3001" },
      }),
    ),
  ).toBe(false);
});
