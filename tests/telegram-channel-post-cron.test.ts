import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const f = vi.hoisted(() => ({
  staffIdentity: vi.fn(),
  sameOrigin: vi.fn(),
  hasPostedWithinHours: vi.fn(),
  postNextQueuedVideo: vi.fn(),
}));

vi.mock("../lib/admin/access", () => ({ staffIdentity: f.staffIdentity }));
vi.mock("../lib/auth/http", () => ({ sameOrigin: f.sameOrigin }));
vi.mock("../lib/telegram/channel-post", () => ({
  hasPostedWithinHours: f.hasPostedWithinHours,
  postNextQueuedVideo: f.postNextQueuedVideo,
}));
vi.mock("../lib/cron/trigger-token", () => ({
  isAuthorizedCronCall: async (request: Request) => {
    const secret = process.env.CRON_SECRET;
    const auth = request.headers.get("authorization");
    return Boolean(secret && auth === `Bearer ${secret}`);
  },
}));

import { GET, POST } from "../app/api/cron/telegram-channel-post/route";

function req(
  method: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new NextRequest("https://app.example/api/cron/telegram-channel-post", {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.TELEGRAM_BOT_TOKEN = "test-token";
  process.env.CRON_SECRET = "test-cron-secret";
  f.staffIdentity.mockResolvedValue(null);
  f.sameOrigin.mockReturnValue(true);
  f.hasPostedWithinHours.mockResolvedValue(false);
});

it("rejects a caller with neither admin cookie nor cron secret", async () => {
  const res = await GET(req("GET"));
  expect(res.status).toBe(401);
  expect(f.postNextQueuedVideo).not.toHaveBeenCalled();
});

it("posts the next queued video when nothing went out today", async () => {
  f.postNextQueuedVideo.mockResolvedValue({
    posted: true,
    duplicate: false,
    messageId: 7,
  });
  const res = await GET(
    req("GET", undefined, { authorization: "Bearer test-cron-secret" }),
  );
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({
    result: { posted: true, duplicate: false, messageId: 7 },
  });
});

it("skips the daily run once something has already posted today", async () => {
  f.hasPostedWithinHours.mockResolvedValue(true);
  const res = await GET(
    req("GET", undefined, { authorization: "Bearer test-cron-secret" }),
  );
  expect(await res.json()).toEqual({ skippedReason: "posted_today" });
  expect(f.postNextQueuedVideo).not.toHaveBeenCalled();
});

it("reports missing_bot_token instead of calling Telegram", async () => {
  delete process.env.TELEGRAM_BOT_TOKEN;
  const res = await GET(
    req("GET", undefined, { authorization: "Bearer test-cron-secret" }),
  );
  expect(await res.json()).toEqual({ skippedReason: "missing_bot_token" });
  expect(f.postNextQueuedVideo).not.toHaveBeenCalled();
});

it("lets an admin force a post past the once-a-day throttle", async () => {
  f.staffIdentity.mockResolvedValue({ role: "admin" });
  f.hasPostedWithinHours.mockResolvedValue(true);
  f.postNextQueuedVideo.mockResolvedValue({
    posted: true,
    duplicate: false,
    messageId: 9,
  });
  const res = await POST(req("POST", { force: true }));
  expect(await res.json()).toEqual({
    result: { posted: true, duplicate: false, messageId: 9 },
  });
});

it("ignores force from a non-admin cron caller", async () => {
  f.hasPostedWithinHours.mockResolvedValue(true);
  const res = await POST(
    req("POST", { force: true }, { authorization: "Bearer test-cron-secret" }),
  );
  expect(await res.json()).toEqual({ skippedReason: "posted_today" });
  expect(f.postNextQueuedVideo).not.toHaveBeenCalled();
});

it("rejects an admin POST from a different origin", async () => {
  f.staffIdentity.mockResolvedValue({ role: "admin" });
  f.sameOrigin.mockReturnValue(false);
  const res = await POST(req("POST", { force: true }));
  expect(res.status).toBe(401);
});
