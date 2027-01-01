import "server-only";
import { createAdmin } from "@/lib/supabase/admin";
import { CHANNEL_POST_QUEUE } from "./channel-post-queue";

export function channelId(): string {
  return process.env.TELEGRAM_CHANNEL_ID || "@lummeoo";
}

function botUsername(): string {
  return process.env.TELEGRAM_BOT_USERNAME || "lummeo_bot";
}

async function callTelegram(
  token: string,
  method: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; result?: unknown; description?: string }> {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json().catch(() => ({ ok: false }))) as {
    ok: boolean;
    result?: unknown;
    description?: string;
  };
}

/**
 * Confirms the bot is an administrator of our own channel with permission to
 * post, before anything tries to publish there.
 */
export async function checkChannelPostAccess(
  token: string,
): Promise<{ canPost: boolean; status?: string; reason?: string }> {
  const me = await callTelegram(token, "getMe", {});
  const botId = (me.result as { id?: number } | undefined)?.id;
  if (!me.ok || !botId) {
    return { canPost: false, reason: me.description ?? "getMe_failed" };
  }

  const member = await callTelegram(token, "getChatMember", {
    chat_id: channelId(),
    user_id: botId,
  });
  if (!member.ok) {
    return {
      canPost: false,
      reason: member.description ?? "getChatMember_failed",
    };
  }

  const info = member.result as
    { status?: string; can_post_messages?: boolean } | undefined;
  const status = info?.status;
  const canPost =
    status === "creator" ||
    (status === "administrator" && info?.can_post_messages !== false);
  return { canPost, status };
}

export interface ChannelVideoPost {
  itemId: string;
  videoUrl: string;
  caption: string;
  buttonText?: string;
  buttonUrl?: string;
}

export type ChannelPostResult =
  | { posted: true; duplicate: false; messageId: number }
  | { posted: false; duplicate: true; messageId: number | null }
  | { posted: false; duplicate: false; error: string };

/**
 * Posts a video with a caption and a source-tagged CTA button to the
 * channel, exactly once per itemId. The row is claimed before calling
 * Telegram (and released on failure) so a retry can never double-post.
 */
export async function postVideoToChannel(
  token: string,
  post: ChannelVideoPost,
): Promise<ChannelPostResult> {
  const admin = createAdmin();
  const channel = channelId();

  const { data: existing } = await admin
    .from("telegram_channel_posts")
    .select("message_id")
    .eq("item_id", post.itemId)
    .maybeSingle();
  if (existing) {
    return { posted: false, duplicate: true, messageId: existing.message_id };
  }

  const { error: claimError } = await admin
    .from("telegram_channel_posts")
    .insert({ item_id: post.itemId, channel });
  if (claimError) {
    // Unique violation means another request claimed it first; treat as duplicate.
    return { posted: false, duplicate: true, messageId: null };
  }

  const buttonUrl =
    post.buttonUrl ?? `https://t.me/${botUsername()}?start=src_${post.itemId}`;
  // Cache-bust: Telegram's servers appear to remember a URL that failed to
  // fetch (same "failed to get HTTP URL content" error recurred on a later
  // retry even after the real bug - videos being auth-gated - was fixed and
  // confirmed fetchable from every other client). A fresh query string makes
  // each attempt look like a new URL to Telegram.
  const videoUrlForSend = `${post.videoUrl}${
    post.videoUrl.includes("?") ? "&" : "?"
  }cb=${Date.now()}`;
  const sent = await callTelegram(token, "sendVideo", {
    chat_id: channel,
    video: videoUrlForSend,
    caption: post.caption,
    protect_content: false,
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: post.buttonText ?? "🚀 Lummeo'da bepul sinab ko'ring",
            url: buttonUrl,
          },
        ],
      ],
    },
  });

  const messageId = (sent.result as { message_id?: number } | undefined)
    ?.message_id;
  if (!sent.ok || !messageId) {
    console.log(
      "[telegram-channel-post] sendVideo failed",
      post.itemId,
      sent.description,
    );
    // Release the claim so a genuine retry (not a race) can try again.
    await admin
      .from("telegram_channel_posts")
      .delete()
      .eq("item_id", post.itemId);
    return {
      posted: false,
      duplicate: false,
      error: sent.description ?? "send_failed",
    };
  }

  await admin
    .from("telegram_channel_posts")
    .update({ message_id: messageId })
    .eq("item_id", post.itemId);
  return { posted: true, duplicate: false, messageId };
}

export interface ChannelPostQueueStatus {
  total: number;
  posted: number;
  nextItemId: string | null;
}

/**
 * Which repo-committed queue entries have already gone out, and which one
 * is up next — used by the daily cron and the admin panel's status view.
 */
export async function getChannelPostQueueStatus(): Promise<ChannelPostQueueStatus> {
  const admin = createAdmin();
  const { data } = await admin.from("telegram_channel_posts").select("item_id");
  const postedIds = new Set(
    (data ?? []).map((row: { item_id: string }) => row.item_id),
  );
  const next = CHANNEL_POST_QUEUE.find((item) => !postedIds.has(item.itemId));
  return {
    total: CHANNEL_POST_QUEUE.length,
    posted: postedIds.size,
    nextItemId: next?.itemId ?? null,
  };
}

/** True if any channel post has gone out within the last `hours` hours. */
export async function hasPostedWithinHours(hours: number): Promise<boolean> {
  const admin = createAdmin();
  const since = new Date(Date.now() - hours * 3600_000).toISOString();
  const { data } = await admin
    .from("telegram_channel_posts")
    .select("item_id")
    .gte("posted_at", since)
    .limit(1);
  return Boolean(data && data.length > 0);
}

export type PostNextQueuedResult =
  ChannelPostResult | { posted: false; duplicate: false; error: "queue_empty" };

/** Posts the next not-yet-posted queue entry, if any remain. */
export async function postNextQueuedVideo(
  token: string,
): Promise<PostNextQueuedResult> {
  const status = await getChannelPostQueueStatus();
  if (!status.nextItemId) {
    return { posted: false, duplicate: false, error: "queue_empty" };
  }
  const item = CHANNEL_POST_QUEUE.find((i) => i.itemId === status.nextItemId);
  if (!item) {
    return { posted: false, duplicate: false, error: "queue_empty" };
  }
  return postVideoToChannel(token, item);
}
