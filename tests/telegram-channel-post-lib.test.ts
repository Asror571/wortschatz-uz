import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const f = vi.hoisted(() => ({
  fetch: vi.fn(),
  rows: new Map<
    string,
    {
      item_id: string;
      channel: string;
      message_id: number | null;
      posted_at?: string;
    }
  >(),
}));

function tableApi() {
  return {
    select: () => {
      const list = () =>
        Promise.resolve({
          data: Array.from(f.rows.values()).map((r) => ({
            item_id: r.item_id,
          })),
          error: null,
        });
      return Object.assign(list(), {
        eq: (col: string, value: string) => ({
          maybeSingle: async () => ({
            data: col === "item_id" ? (f.rows.get(value) ?? null) : null,
            error: null,
          }),
        }),
        gte: (_col: string, since: string) => ({
          limit: async () => ({
            data: Array.from(f.rows.values())
              .filter((r) => (r.posted_at ?? "") >= since)
              .map((r) => ({ item_id: r.item_id })),
            error: null,
          }),
        }),
      });
    },
    insert: (row: { item_id: string; channel: string }) => {
      if (f.rows.has(row.item_id)) {
        return Promise.resolve({ error: { message: "duplicate key" } });
      }
      f.rows.set(row.item_id, {
        ...row,
        message_id: null,
        posted_at: new Date().toISOString(),
      });
      return Promise.resolve({ error: null });
    },
    update: (patch: { message_id: number }) => ({
      eq: (_col: string, value: string) => {
        const row = f.rows.get(value);
        if (row) row.message_id = patch.message_id;
        return Promise.resolve({ error: null });
      },
    }),
    delete: () => ({
      eq: (_col: string, value: string) => {
        f.rows.delete(value);
        return Promise.resolve({ error: null });
      },
    }),
  };
}

vi.mock("../lib/supabase/admin", () => ({
  createAdmin: () => ({ from: () => tableApi() }),
}));

import {
  channelId,
  checkChannelPostAccess,
  getChannelPostQueueStatus,
  hasPostedWithinHours,
  postNextQueuedVideo,
  postVideoToChannel,
} from "../lib/telegram/channel-post";
import { CHANNEL_POST_QUEUE } from "../lib/telegram/channel-post-queue";

beforeEach(() => {
  vi.clearAllMocks();
  f.rows.clear();
  vi.stubGlobal("fetch", f.fetch);
});

it("defaults the channel to @lummeoo", () => {
  expect(channelId()).toBe("@lummeoo");
});

it("reports the bot can post when it is a channel administrator with posting rights", async () => {
  f.fetch
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, result: { id: 777 } })),
    )
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          result: { status: "administrator", can_post_messages: true },
        }),
      ),
    );
  const access = await checkChannelPostAccess("tok");
  expect(access).toEqual({ canPost: true, status: "administrator" });
  expect(f.fetch.mock.calls[1][0]).toContain("/getChatMember");
});

it("reports the bot cannot post when it lacks posting rights", async () => {
  f.fetch
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, result: { id: 777 } })),
    )
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          result: { status: "administrator", can_post_messages: false },
        }),
      ),
    );
  expect(await checkChannelPostAccess("tok")).toEqual({
    canPost: false,
    status: "administrator",
  });
});

it("posts a video once, with a source-tagged default CTA button", async () => {
  f.fetch.mockResolvedValueOnce(
    new Response(JSON.stringify({ ok: true, result: { message_id: 42 } })),
  );
  const result = await postVideoToChannel("tok", {
    itemId: "a1_yonalish",
    videoUrl: "https://lummeo.vercel.app/videos/a1_yonalish.mp4",
    caption: "Yo'nalish so'rash - A1",
  });
  expect(result).toEqual({ posted: true, duplicate: false, messageId: 42 });
  const sendCall = JSON.parse(f.fetch.mock.calls[0][1].body);
  expect(sendCall.chat_id).toBe("@lummeoo");
  expect(sendCall.reply_markup.inline_keyboard[0][0].url).toBe(
    "https://t.me/lummeo_bot?start=src_a1_yonalish",
  );
  expect(f.rows.get("a1_yonalish")?.message_id).toBe(42);
  // Cache-bust so a retry (e.g. after Telegram negatively cached an earlier
  // failed fetch of the same URL) is never sent as the exact same URL again.
  expect(sendCall.video).toMatch(
    /^https:\/\/lummeo\.vercel\.app\/videos\/a1_yonalish\.mp4\?cb=\d+$/,
  );
});

it("never posts the same item twice", async () => {
  f.fetch.mockResolvedValueOnce(
    new Response(JSON.stringify({ ok: true, result: { message_id: 42 } })),
  );
  await postVideoToChannel("tok", {
    itemId: "dup",
    videoUrl: "https://lummeo.vercel.app/videos/dup.mp4",
    caption: "x",
  });
  f.fetch.mockClear();
  const second = await postVideoToChannel("tok", {
    itemId: "dup",
    videoUrl: "https://lummeo.vercel.app/videos/dup.mp4",
    caption: "x",
  });
  expect(second).toEqual({ posted: false, duplicate: true, messageId: 42 });
  expect(f.fetch).not.toHaveBeenCalled();
});

it("releases the claim so a genuinely failed send can be retried", async () => {
  f.fetch.mockResolvedValueOnce(
    new Response(JSON.stringify({ ok: false, description: "chat not found" })),
  );
  const result = await postVideoToChannel("tok", {
    itemId: "failed",
    videoUrl: "https://lummeo.vercel.app/videos/failed.mp4",
    caption: "x",
  });
  expect(result).toEqual({
    posted: false,
    duplicate: false,
    error: "chat not found",
  });
  expect(f.rows.has("failed")).toBe(false);

  f.fetch.mockResolvedValueOnce(
    new Response(JSON.stringify({ ok: true, result: { message_id: 9 } })),
  );
  const retry = await postVideoToChannel("tok", {
    itemId: "failed",
    videoUrl: "https://lummeo.vercel.app/videos/failed.mp4",
    caption: "x",
  });
  expect(retry).toEqual({ posted: true, duplicate: false, messageId: 9 });
});

it("reports the queue as fully unposted when the table is empty", async () => {
  const status = await getChannelPostQueueStatus();
  expect(status).toEqual({
    total: CHANNEL_POST_QUEUE.length,
    posted: 0,
    nextItemId: CHANNEL_POST_QUEUE[0].itemId,
  });
});

it("posts the next queued video and advances the queue", async () => {
  f.fetch.mockResolvedValueOnce(
    new Response(JSON.stringify({ ok: true, result: { message_id: 1 } })),
  );
  const first = await postNextQueuedVideo("tok");
  expect(first).toEqual({ posted: true, duplicate: false, messageId: 1 });

  const status = await getChannelPostQueueStatus();
  expect(status.posted).toBe(1);
  expect(status.nextItemId).toBe(CHANNEL_POST_QUEUE[1].itemId);
});

it("reports queue_empty once every queue entry has been posted", async () => {
  for (let i = 0; i < CHANNEL_POST_QUEUE.length; i++) {
    f.fetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, result: { message_id: i + 1 } })),
    );
    await postNextQueuedVideo("tok");
  }
  const result = await postNextQueuedVideo("tok");
  expect(result).toEqual({
    posted: false,
    duplicate: false,
    error: "queue_empty",
  });
});

it("knows whether anything posted within the last N hours", async () => {
  expect(await hasPostedWithinHours(24)).toBe(false);
  f.fetch.mockResolvedValueOnce(
    new Response(JSON.stringify({ ok: true, result: { message_id: 1 } })),
  );
  await postNextQueuedVideo("tok");
  expect(await hasPostedWithinHours(24)).toBe(true);
  expect(await hasPostedWithinHours(-1)).toBe(false);
});
