import { createAdmin } from "@/lib/supabase/admin";
import { safeNext } from "./telegram";
import { appOrigin } from "./http";
import { generateOpaqueToken, hashDeepLinkToken } from "./token-hash";

export { hashDeepLinkToken };

const LINK_TTL_MS = 15 * 60 * 1000;
const MAGIC_TTL_MS = 72 * 60 * 60 * 1000;

export async function isUserOnboardingCompleted(userId: string): Promise<boolean> {
  try {
    const admin = createAdmin();
    const [uRes, pRes, lpRes] = await Promise.all([
      admin
        .from("users")
        .select("onboarding_completed_at")
        .eq("id", userId)
        .maybeSingle(),
      admin
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", userId)
        .maybeSingle(),
      admin
        .from("learning_profiles")
        .select("completed_at")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);
    return Boolean(
      uRes.data?.onboarding_completed_at ||
        pRes.data?.onboarding_completed ||
        lpRes.data?.completed_at,
    );
  } catch {
    return false;
  }
}

export async function createTelegramLinkToken(options: {
  userId: string;
  botUsername: string;
  targetPath?: string;
}): Promise<{ url: string; rawToken: string; expiresAt: string }> {
  const admin = createAdmin();
  const rawToken = generateOpaqueToken();
  const tokenHash = hashDeepLinkToken(rawToken);
  const expiresAt = new Date(Date.now() + LINK_TTL_MS).toISOString();

  const { error } = await admin.from("telegram_link_tokens").insert({
    token_hash: tokenHash,
    purpose: "link_telegram",
    user_id: options.userId,
    target_path: safeNext(options.targetPath ?? "/"),
    expires_at: expiresAt,
  });

  if (error) {
    throw new Error("Unable to generate Telegram link token");
  }

  return {
    url: `https://t.me/${options.botUsername}?start=link_${rawToken}`,
    rawToken,
    expiresAt,
  };
}

export async function consumeTelegramLinkToken(options: {
  rawToken: string;
  telegramId: number;
  chatId: number;
  username?: string | null;
}): Promise<{ ok: true; userId: string } | { ok: false; reason: "invalid" | "expired" | "already_bound" }> {
  const admin = createAdmin();
  const tokenHash = hashDeepLinkToken(options.rawToken);

  const { data: row, error } = await admin
    .from("telegram_link_tokens")
    .select("token_hash, purpose, user_id, expires_at, used_at")
    .eq("token_hash", tokenHash)
    .eq("purpose", "link_telegram")
    .maybeSingle();

  if (error || !row || row.used_at) {
    return { ok: false, reason: "invalid" };
  }
  if (Date.parse(row.expires_at) <= Date.now()) {
    return { ok: false, reason: "expired" };
  }

  // Prevent account hijacking or duplicate telegram bindings
  const { data: conflict } = await admin
    .from("users")
    .select("id")
    .eq("telegram_id", options.telegramId)
    .neq("id", row.user_id)
    .maybeSingle();

  if (conflict?.id) {
    return { ok: false, reason: "already_bound" };
  }

  const nowIso = new Date().toISOString();
  const { data: claimed } = await admin
    .from("telegram_link_tokens")
    .update({ used_at: nowIso })
    .eq("token_hash", tokenHash)
    .is("used_at", null)
    .select("user_id")
    .maybeSingle();

  if (!claimed?.user_id) {
    return { ok: false, reason: "invalid" };
  }

  const safeUsername = options.username
    ? options.username.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase().slice(0, 30)
    : undefined;

  await admin
    .from("users")
    .update({
      telegram_id: options.telegramId,
      telegram_chat_id: options.chatId,
      notifications_enabled: true,
      bot_blocked: false,
      last_active_at: nowIso,
      ...(safeUsername ? { username: safeUsername } : {}),
    })
    .eq("id", claimed.user_id);

  return { ok: true, userId: claimed.user_id };
}

export async function createBotMagicLink(options: {
  userId: string;
  targetPath: string;
  notificationId?: string | null;
  origin?: string;
}): Promise<string> {
  const admin = createAdmin();
  const rawToken = generateOpaqueToken();
  const tokenHash = hashDeepLinkToken(rawToken);
  const expiresAt = new Date(Date.now() + MAGIC_TTL_MS).toISOString();

  await admin.from("telegram_link_tokens").insert({
    token_hash: tokenHash,
    purpose: "magic_login",
    user_id: options.userId,
    target_path: safeNext(options.targetPath),
    notification_id: options.notificationId ?? null,
    expires_at: expiresAt,
  });

  const base = options.origin || appOrigin();
  return `${base}/auth/magic-bot?m=${encodeURIComponent(rawToken)}`;
}

export async function redeemMagicBotToken(rawToken: string): Promise<{
  ok: true;
  userId: string;
  targetPath: string;
  onboardingCompleted: boolean;
} | {
  ok: false;
  reason: "invalid" | "expired" | "blocked" | "session_failed";
}> {
  const admin = createAdmin();
  const tokenHash = hashDeepLinkToken(rawToken);
  const { data: row } = await admin
    .from("telegram_link_tokens")
    .select("token_hash, purpose, user_id, target_path, notification_id, expires_at, used_at")
    .eq("token_hash", tokenHash)
    .eq("purpose", "magic_login")
    .maybeSingle();

  if (!row || row.used_at) return { ok: false, reason: "invalid" };
  if (Date.parse(row.expires_at) <= Date.now()) return { ok: false, reason: "expired" };

  const nowIso = new Date().toISOString();
  const { data: claimed } = await admin
    .from("telegram_link_tokens")
    .update({ used_at: nowIso })
    .eq("token_hash", tokenHash)
    .is("used_at", null)
    .select("user_id, target_path, notification_id")
    .maybeSingle();

  if (!claimed) return { ok: false, reason: "invalid" };

  if (claimed.notification_id) {
    await admin
      .from("notification_log")
      .update({ status: "clicked", clicked_at: nowIso, returned_at: nowIso })
      .eq("id", claimed.notification_id);
  }

  const { data: userRow } = await admin
    .from("users")
    .select("id, email, telegram_id, is_blocked")
    .eq("id", claimed.user_id)
    .maybeSingle();

  if (!userRow || userRow.is_blocked) {
    return { ok: false, reason: "blocked" };
  }

  await admin
    .from("users")
    .update({ last_active_at: nowIso })
    .eq("id", claimed.user_id);

  // If browser doesn't already hold a session for this user, establish one cleanly via OTP
  const { createClient } = await import("@/lib/supabase/server");
  const client = await createClient();
  const {
    data: { user: currentSessionUser },
  } = await client.auth.getUser().catch(() => ({ data: { user: null } }));

  if (currentSessionUser?.id !== claimed.user_id) {
    const authUser = await admin.auth.admin.getUserById(claimed.user_id);
    const loginEmail =
      userRow.email ||
      authUser.data?.user?.email ||
      (userRow.telegram_id ? `tg_${userRow.telegram_id}@telegram.wortschatz.uz` : null);

    if (!loginEmail) {
      return { ok: false, reason: "session_failed" };
    }

    const link = await admin.auth.admin.generateLink({
      type: "magiclink",
      email: loginEmail,
    });
    const tokenHashOtp = link.data.properties?.hashed_token;
    if (link.error || !tokenHashOtp) {
      return { ok: false, reason: "session_failed" };
    }
    const verified = await client.auth.verifyOtp({
      token_hash: tokenHashOtp,
      type: "magiclink",
    });
    if (verified.error) {
      return { ok: false, reason: "session_failed" };
    }
  }

  const onboardingCompleted = await isUserOnboardingCompleted(claimed.user_id);
  return {
    ok: true,
    userId: claimed.user_id,
    targetPath: safeNext(claimed.target_path),
    onboardingCompleted,
  };
}
