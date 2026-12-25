import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const f = vi.hoisted(() => ({
  staffIdentity: vi.fn(),
  sameOrigin: vi.fn(),
  checkChannelPostAccess: vi.fn(),
  postVideoToChannel: vi.fn(),
  getChannelPostQueueStatus: vi.fn(),
}));

vi.mock("../lib/admin/access", () => ({ staffIdentity: f.staffIdentity }));
vi.mock("../lib/auth/http", () => ({ sameOrigin: f.sameOrigin }));
vi.mock("../lib/telegram/channel-post", () => ({
  channelId: () => "@lummeoo",
  checkChannelPostAccess: f.checkChannelPostAccess,
  postVideoToChannel: f.postVideoToChannel,
  getChannelPostQueueStatus: f.getChannelPostQueueStatus,
}));

import { GET, POST } from "../app/api/admin/telegram-channel-post/route";

function req(
  method: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new NextRequest(
    "https://app.example/api/admin/telegram-channel-post",
    {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    },
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.TELEGRAM_BOT_TOKEN = "test-token";
  process.env.CRON_SECRET = "test-cron-secret";
  f.staffIdentity.mockResolvedValue(null);
  f.sameOrigin.mockReturnValue(true);
  f.getChannelPostQueueStatus.mockResolvedValue({
    total: 3,
    posted: 0,
    nextItemId: "hoeren-a1-transport",
  });
});

it("rejects a caller with neither admin cookie nor cron secret", async () => {
  const res = await GET(req("GET"));
  expect(res.status).toBe(401);
  expect(f.checkChannelPostAccess).not.toHaveBeenCalled();
});

it("accepts the cron secret and reports channel access", async () => {
  f.checkChannelPostAccess.mockResolvedValue({
    canPost: true,
    status: "administrator",
  });
  const res = await GET(
    req("GET", undefined, { authorization: "Bearer test-cron-secret" }),
  );
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({
    channel: "@lummeoo",
    canPost: true,
    status: "administrator",
    queue: { total: 3, posted: 0, nextItemId: "hoeren-a1-transport" },
  });
});

it("accepts an authenticated admin on the same origin", async () => {
  f.staffIdentity.mockResolvedValue({ role: "admin" });
  f.checkChannelPostAccess.mockResolvedValue({
    canPost: true,
    status: "creator",
  });
  const res = await GET(req("GET"));
  expect(res.status).toBe(200);
});

it("rejects an invalid post body before touching Telegram", async () => {
  const res = await POST(
    req(
      "POST",
      { itemId: "bad id with spaces", videoUrl: "not-a-url", caption: "" },
      { authorization: "Bearer test-cron-secret" },
    ),
  );
  expect(res.status).toBe(400);
  expect(f.postVideoToChannel).not.toHaveBeenCalled();
});

it("posts a valid video and returns the result", async () => {
  f.postVideoToChannel.mockResolvedValue({
    posted: true,
    duplicate: false,
    messageId: 42,
  });
  const res = await POST(
    req(
      "POST",
      {
        itemId: "a1_yonalish",
        videoUrl: "https://lummeo.vercel.app/videos/a1_yonalish.mp4",
        caption: "Yo'nalish so'rash",
      },
      { authorization: "Bearer test-cron-secret" },
    ),
  );
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({
    posted: true,
    duplicate: false,
    messageId: 42,
  });
  expect(f.postVideoToChannel).toHaveBeenCalledWith(
    "test-token",
    expect.objectContaining({ itemId: "a1_yonalish" }),
  );
});

it("returns a 502 when Telegram rejects the send", async () => {
  f.postVideoToChannel.mockResolvedValue({
    posted: false,
    duplicate: false,
    error: "chat not found",
  });
  const res = await POST(
    req(
      "POST",
      {
        itemId: "x",
        videoUrl: "https://lummeo.vercel.app/videos/x.mp4",
        caption: "x",
      },
      { authorization: "Bearer test-cron-secret" },
    ),
  );
  expect(res.status).toBe(502);
});
