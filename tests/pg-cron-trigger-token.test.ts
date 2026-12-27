import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const f = vi.hoisted(() => ({
  maybeSingle: vi.fn(),
}));

vi.mock("../lib/supabase/admin", () => ({
  createAdmin: () => ({
    from: (table: string) => {
      if (table !== "cron_trigger_tokens") {
        throw new Error(`unexpected table ${table}`);
      }
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: f.maybeSingle,
          }),
        }),
      };
    },
  }),
}));

import {
  isAuthorizedCronCall,
  isAuthorizedPgCronCall,
} from "../lib/cron/trigger-token";

function req(authorization?: string) {
  return new Request("https://app.example/api/cron/anything", {
    headers: authorization ? { authorization } : {},
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  delete process.env.CRON_SECRET;
});

it("rejects a call with no Authorization header", async () => {
  expect(await isAuthorizedPgCronCall(req())).toBe(false);
  expect(f.maybeSingle).not.toHaveBeenCalled();
});

it("accepts a bearer token matching the stored pg_cron token", async () => {
  f.maybeSingle.mockResolvedValue({
    data: { token: "11111111-1111-1111-1111-111111111111" },
  });
  expect(
    await isAuthorizedPgCronCall(
      req("Bearer 11111111-1111-1111-1111-111111111111"),
    ),
  ).toBe(true);
});

it("rejects a bearer token that doesn't match the stored token", async () => {
  f.maybeSingle.mockResolvedValue({
    data: { token: "11111111-1111-1111-1111-111111111111" },
  });
  expect(await isAuthorizedPgCronCall(req("Bearer wrong-token"))).toBe(false);
});

it("fails closed when the token lookup throws", async () => {
  f.maybeSingle.mockRejectedValue(new Error("db unavailable"));
  expect(await isAuthorizedPgCronCall(req("Bearer anything-at-all"))).toBe(
    false,
  );
});

it("isAuthorizedCronCall accepts CRON_SECRET without touching the DB", async () => {
  process.env.CRON_SECRET = "a-secret";
  expect(await isAuthorizedCronCall(req("Bearer a-secret"))).toBe(true);
  expect(f.maybeSingle).not.toHaveBeenCalled();
});

it("isAuthorizedCronCall falls back to the pg_cron token when CRON_SECRET doesn't match", async () => {
  process.env.CRON_SECRET = "a-secret";
  f.maybeSingle.mockResolvedValue({
    data: { token: "22222222-2222-2222-2222-222222222222" },
  });
  expect(
    await isAuthorizedCronCall(
      req("Bearer 22222222-2222-2222-2222-222222222222"),
    ),
  ).toBe(true);
});
