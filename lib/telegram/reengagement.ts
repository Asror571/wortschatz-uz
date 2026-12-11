import { createAdmin } from "@/lib/supabase/admin";
import { appOrigin } from "@/lib/auth/http";
import { createBotMagicLink } from "@/lib/auth/bot-deep-link";
import { tashkentDay } from "@/lib/srs";
import {
  canSendWithinFrequencyCap,
  isTashkentQuietHours,
  pickMessageVariant,
  type NotificationType,
} from "./policy";

export {
  canSendWithinFrequencyCap,
  isTashkentQuietHours,
  pickMessageVariant,
  type NotificationType,
};

export interface TelegramSendResult {
  ok: boolean;
  blocked?: boolean;
  errorCode?: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sends a single Telegram message with 429 retry/backoff and 403 bot_blocked detection.
 */
export async function sendTelegramWithRetry(options: {
  token: string;
  chatId: number;
  text: string;
  replyMarkup?: unknown;
  maxRetries?: number;
}): Promise<TelegramSendResult> {
  const maxRetries = options.maxRetries ?? 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${options.token}/sendMessage`,
        {
          method: "POST",
          signal: AbortSignal.timeout(8000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: options.chatId,
            text: options.text,
            ...(options.replyMarkup
              ? { reply_markup: options.replyMarkup }
              : {}),
          }),
        },
      );

      if (res.ok) {
        return { ok: true };
      }

      const errJson = (await res.json().catch(() => ({}))) as {
        error_code?: number;
        description?: string;
        parameters?: { retry_after?: number };
      };

      if (res.status === 403 || errJson.error_code === 403) {
        // Telegram returns 403 both when the user truly blocked the bot and when the
        // bot has never exchanged a message with that chat (e.g. Mini App login without
        // ever pressing /start). Only the former should permanently blacklist the user —
        // the latter is recoverable once they start the bot, so don't conflate them.
        const neverStarted = /can.?t initiate conversation/i.test(
          errJson.description ?? "",
        );
        return neverStarted
          ? { ok: false, blocked: false, errorCode: "tg_not_started_403" }
          : { ok: false, blocked: true, errorCode: "bot_blocked_403" };
      }

      if (res.status === 429 && attempt < maxRetries) {
        const waitSec = Math.min(
          10,
          Math.max(1, errJson.parameters?.retry_after ?? 2),
        );
        await sleep(waitSec * 1000);
        continue;
      }

      if (res.status >= 500 && attempt < maxRetries) {
        await sleep(400 * 2 ** attempt);
        continue;
      }

      return { ok: false, errorCode: `tg_http_${res.status}` };
    } catch {
      if (attempt < maxRetries) {
        await sleep(300 * 2 ** attempt);
        continue;
      }
      return { ok: false, errorCode: "tg_network_error" };
    }
  }

  return { ok: false, errorCode: "tg_retry_exhausted" };
}

async function dispatchTrackedNotification(options: {
  userId: string;
  chatId: number;
  type: NotificationType;
  idempotencyKey: string;
  targetPathOverride?: string;
  now?: Date;
}): Promise<{
  status: "sent" | "blocked" | "failed" | "duplicate" | "no_token";
}> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { status: "no_token" };

  const admin = createAdmin();
  const now = options.now ?? new Date();
  const tpl = pickMessageVariant(options.type, options.userId, now);
  const targetPath = options.targetPathOverride || tpl.targetPath;

  const { data: logRow, error: insertErr } = await admin
    .from("notification_log")
    .insert({
      user_id: options.userId,
      type: options.type,
      variant: tpl.variant,
      idempotency_key: options.idempotencyKey,
      status: "sent",
    })
    .select("id")
    .maybeSingle();

  if (insertErr) {
    // Unique constraint conflict -> already sent idempotently
    if (insertErr.code === "23505") {
      return { status: "duplicate" };
    }
    return { status: "failed" };
  }

  const origin = appOrigin();
  const magicUrl = await createBotMagicLink({
    userId: options.userId,
    targetPath,
    notificationId: logRow?.id ?? null,
    origin,
  }).catch(() => `${origin}${targetPath}`);

  const inlineKeyboard = [
    [{ text: tpl.buttonLabel, url: magicUrl }],
    [
      {
        text: "📱 Mini App’da ochish",
        web_app: {
          url: `${origin}/tg${targetPath === "/" ? "" : `?startapp=${encodeURIComponent(targetPath.replace(/^\//, ""))}`}`,
        },
      },
    ],
  ];

  const footer = "\n\n🔕 Eslatmalarni o‘chirish: /stop";
  const result = await sendTelegramWithRetry({
    token,
    chatId: options.chatId,
    text: `${tpl.text}${footer}`,
    replyMarkup: { inline_keyboard: inlineKeyboard },
  });

  if (result.ok) {
    if (logRow?.id) {
      await admin
        .from("notification_log")
        .update({ status: "delivered" })
        .eq("id", logRow.id);
    }
    return { status: "sent" };
  }

  if (result.blocked) {
    await admin
      .from("users")
      .update({ bot_blocked: true })
      .eq("id", options.userId);
    if (logRow?.id) {
      await admin
        .from("notification_log")
        .update({ status: "blocked", error_code: result.errorCode ?? "403" })
        .eq("id", logRow.id);
    }
    return { status: "blocked" };
  }

  if (logRow?.id) {
    await admin
      .from("notification_log")
      .update({
        status: "failed",
        error_code: result.errorCode ?? "send_failed",
      })
      .eq("id", logRow.id);
  }
  return { status: "failed" };
}

/**
 * Sends an idempotent welcome message right after bot registration or onboarding finish.
 */
export async function sendWelcomeBotMessage(options: {
  userId: string;
  chatId?: number | null;
  onboardingCompleted?: boolean;
}): Promise<boolean> {
  try {
    const admin = createAdmin();
    const { data: u } = await admin
      .from("users")
      .select(
        "telegram_chat_id, telegram_id, notifications_enabled, bot_blocked",
      )
      .eq("id", options.userId)
      .maybeSingle();

    const chatId = options.chatId ?? u?.telegram_chat_id ?? u?.telegram_id;
    if (!chatId || u?.notifications_enabled === false || u?.bot_blocked) {
      return false;
    }

    const res = await dispatchTrackedNotification({
      userId: options.userId,
      chatId: Number(chatId),
      type: "welcome",
      idempotencyKey: `welcome:${options.userId}`,
      targetPathOverride: options.onboardingCompleted ? "/a0" : "/onboarding",
    });
    return res.status === "sent";
  } catch {
    return false;
  }
}

export interface ReengagementRunSummary {
  ok: boolean;
  skippedReason?: "quiet_hours" | "missing_bot_token";
  scanned: number;
  sent: number;
  blocked: number;
  failed: number;
  cappedOrSkipped: number;
}

/**
 * Evaluates eligible Telegram users and dispatches scheduled re-engagement reminders.
 * Strictly honors Tashkent quiet hours (22:00-08:00), 1/day + 3/week cap, opt-out, 403 blocking, and ~25 msg/sec rate limit.
 */
export async function runTelegramReengagementBatch(options?: {
  now?: Date;
  maxBatch?: number;
  ignoreQuietHours?: boolean;
}): Promise<ReengagementRunSummary> {
  const now = options?.now ?? new Date();
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    return {
      ok: false,
      skippedReason: "missing_bot_token",
      scanned: 0,
      sent: 0,
      blocked: 0,
      failed: 0,
      cappedOrSkipped: 0,
    };
  }

  if (!options?.ignoreQuietHours && isTashkentQuietHours(now)) {
    return {
      ok: true,
      skippedReason: "quiet_hours",
      scanned: 0,
      sent: 0,
      blocked: 0,
      failed: 0,
      cappedOrSkipped: 0,
    };
  }

  const admin = createAdmin();
  const limit = Math.min(200, Math.max(1, options?.maxBatch ?? 100));
  const sevenDaysAgoIso = new Date(
    now.getTime() - 7 * 86_400_000,
  ).toISOString();
  const todayStr = tashkentDay(now);

  const { data: candidates } = await admin
    .from("users")
    .select(
      "id, telegram_chat_id, telegram_id, created_at, onboarding_completed_at, last_active_at, notifications_enabled, bot_blocked, is_blocked",
    )
    .eq("notifications_enabled", true)
    .eq("bot_blocked", false)
    .eq("is_blocked", false)
    .or("telegram_chat_id.not.is.null,telegram_id.not.is.null")
    .limit(limit);

  const rows = candidates ?? [];
  if (!rows.length) {
    return {
      ok: true,
      scanned: 0,
      sent: 0,
      blocked: 0,
      failed: 0,
      cappedOrSkipped: 0,
    };
  }

  const userIds = rows.map((r) => r.id);
  const { data: recentLogs } = await admin
    .from("notification_log")
    .select("user_id, type, sent_at, status")
    .in("user_id", userIds)
    .gte("sent_at", sevenDaysAgoIso);

  const logsByUser = new Map<
    string,
    Array<{ type: string; sent_at: string; status: string }>
  >();
  for (const l of recentLogs ?? []) {
    const arr = logsByUser.get(l.user_id) ?? [];
    arr.push(l);
    logsByUser.set(l.user_id, arr);
  }

  let sent = 0;
  let blocked = 0;
  let failed = 0;
  let cappedOrSkipped = 0;

  for (const user of rows) {
    const chatId = Number(user.telegram_chat_id ?? user.telegram_id);
    if (!Number.isFinite(chatId) || chatId <= 0) {
      cappedOrSkipped += 1;
      continue;
    }

    const userLogs = logsByUser.get(user.id) ?? [];
    const cap = canSendWithinFrequencyCap(
      userLogs.filter((l) => l.status !== "skipped").map((l) => l.sent_at),
      now,
    );
    if (!cap.allowed) {
      cappedOrSkipped += 1;
      continue;
    }

    const createdMs = Date.parse(user.created_at);
    const lastActiveMs = Date.parse(user.last_active_at || user.created_at);
    const hoursSinceCreate = (now.getTime() - createdMs) / 3_600_000;
    const daysInactive = (now.getTime() - lastActiveMs) / 86_400_000;

    let chosenType: NotificationType | null = null;
    let idempotencyKey = "";

    if (!user.onboarding_completed_at) {
      if (hoursSinceCreate >= 72) {
        chosenType = "onboarding_3d";
        idempotencyKey = `onboarding_3d:${user.id}`;
      } else if (hoursSinceCreate >= 24) {
        chosenType = "onboarding_24h";
        idempotencyKey = `onboarding_24h:${user.id}`;
      } else if (hoursSinceCreate >= 1) {
        chosenType = "onboarding_1h";
        idempotencyKey = `onboarding_1h:${user.id}`;
      }
    } else if (daysInactive >= 14) {
      chosenType = "inactive_14d";
      idempotencyKey = `inactive_14d:${user.id}:${Math.floor(daysInactive / 14)}`;
    } else if (daysInactive >= 5) {
      chosenType = "inactive_5d";
      idempotencyKey = `inactive_5d:${user.id}:${Math.floor(daysInactive / 7)}`;
    } else if (daysInactive >= 2) {
      chosenType = "inactive_2d";
      idempotencyKey = `inactive_2d:${user.id}:${Math.floor(daysInactive / 3)}`;
    } else if (tashkentDay(new Date(lastActiveMs)) !== todayStr) {
      chosenType = "daily_streak";
      idempotencyKey = `daily_streak:${user.id}:${todayStr}`;
    }

    if (!chosenType) {
      cappedOrSkipped += 1;
      continue;
    }

    const res = await dispatchTrackedNotification({
      userId: user.id,
      chatId,
      type: chosenType,
      idempotencyKey,
      now,
    });

    if (res.status === "sent") sent += 1;
    else if (res.status === "blocked") blocked += 1;
    else if (res.status === "failed") failed += 1;
    else cappedOrSkipped += 1;

    // Pace strictly under 28 messages/sec to respect Telegram rate limits
    await sleep(38);
  }

  return {
    ok: true,
    scanned: rows.length,
    sent,
    blocked,
    failed,
    cappedOrSkipped,
  };
}
