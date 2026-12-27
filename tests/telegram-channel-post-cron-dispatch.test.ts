import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const f = vi.hoisted(() => ({
  createAdmin: vi.fn(),
  runTelegramReengagementBatch: vi.fn(),
  hasPostedWithinHours: vi.fn(),
  postNextQueuedVideo: vi.fn(),
}));

vi.mock("../lib/supabase/admin", () => ({ createAdmin: f.createAdmin }));
vi.mock("../lib/telegram/reengagement", () => ({
  runTelegramReengagementBatch: f.runTelegramReengagementBatch,
}));
vi.mock("../lib/telegram/channel-post", () => ({
  hasPostedWithinHours: f.hasPostedWithinHours,
  postNextQueuedVideo: f.postNextQueuedVideo,
}));

import { GET } from "../app/api/cron/dispatch/route";

function req() {
  return new NextRequest("https://app.example/api/cron/dispatch", {
    headers: { authorization: "Bearer test-cron-secret" },
  });
}

function adminStub() {
  const rpc = vi.fn().mockResolvedValue({ data: 3 });
  const deleteBuilder = { lt: vi.fn().mockResolvedValue({ data: null }) };
  const from = vi.fn().mockReturnValue({ delete: () => deleteBuilder });
  return { rpc, from };
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.CRON_SECRET = "test-cron-secret";
  process.env.TELEGRAM_BOT_TOKEN = "test-token";
  f.createAdmin.mockReturnValue(adminStub());
  f.runTelegramReengagementBatch.mockResolvedValue({ ok: true });
  f.hasPostedWithinHours.mockResolvedValue(false);
  f.postNextQueuedVideo.mockResolvedValue({ posted: true, duplicate: false });
});

afterEach(() => {
  vi.useRealTimers();
});

it("rejects a caller without the cron secret", async () => {
  const res = await GET(
    new NextRequest("https://app.example/api/cron/dispatch"),
  );
  expect(res.status).toBe(401);
  expect(f.runTelegramReengagementBatch).not.toHaveBeenCalled();
});

it("runs nothing outside any job's scheduled window", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-27T12:17:00Z"));
  const res = await GET(req());
  expect(await res.json()).toEqual({ ok: true, ran: {} });
  expect(f.createAdmin).not.toHaveBeenCalled();
  expect(f.runTelegramReengagementBatch).not.toHaveBeenCalled();
  expect(f.postNextQueuedVideo).not.toHaveBeenCalled();
});

it("runs telegram-channel-post at its 06:30 UTC window", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-27T06:30:00Z"));
  const res = await GET(req());
  const body = (await res.json()) as { ran: Record<string, unknown> };
  expect(f.postNextQueuedVideo).toHaveBeenCalledTimes(1);
  expect(body.ran).toHaveProperty("telegram-channel-post");
  expect(body.ran).not.toHaveProperty("cleanup-media");
});

it("runs telegram-reengagement at its 05:00 UTC window", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-27T05:02:00Z"));
  const res = await GET(req());
  const body = (await res.json()) as { ran: Record<string, unknown> };
  expect(f.runTelegramReengagementBatch).toHaveBeenCalledTimes(1);
  expect(body.ran).toHaveProperty("telegram-reengagement");
});

it("runs cleanup-media at its 03:00 UTC window", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-27T03:01:00Z"));
  const res = await GET(req());
  const body = (await res.json()) as { ran: Record<string, unknown> };
  expect(f.createAdmin).toHaveBeenCalledTimes(1);
  expect(body.ran).toHaveProperty("cleanup-media");
});

it("runs reset-leaderboard only on Monday at its 00:05 UTC window", async () => {
  vi.useFakeTimers();
  // 2026-12-28 is a Monday.
  vi.setSystemTime(new Date("2026-12-28T00:06:00Z"));
  const res = await GET(req());
  const body = (await res.json()) as { ran: Record<string, unknown> };
  expect(body.ran).toHaveProperty("reset-leaderboard");
});

it("does not run reset-leaderboard on a non-Monday at 00:05 UTC", async () => {
  vi.useFakeTimers();
  // 2026-12-27 is a Sunday.
  vi.setSystemTime(new Date("2026-12-27T00:06:00Z"));
  const res = await GET(req());
  const body = (await res.json()) as { ran: Record<string, unknown> };
  expect(body.ran).not.toHaveProperty("reset-leaderboard");
});

it("reports a job's failure without crashing the whole tick", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-27T06:30:00Z"));
  f.postNextQueuedVideo.mockRejectedValue(new Error("telegram down"));
  const res = await GET(req());
  const body = (await res.json()) as {
    ok: boolean;
    ran: Record<string, unknown>;
  };
  expect(res.status).toBe(200);
  expect(body.ok).toBe(true);
  expect(body.ran["telegram-channel-post"]).toEqual({
    ok: false,
    error: "job_failed",
  });
});
