import { createAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isUserOnboardingCompleted } from "@/lib/auth/bot-deep-link";
import { sendWelcomeBotMessage } from "@/lib/telegram/reengagement";

export interface TelegramProfile {
  id: string;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  source?: "telegram_mini_app" | "telegram_bot";
  chatId?: number;
}

export async function establishTelegramSession(profile: TelegramProfile) {
  const admin = createAdmin();
  const telegramId = Number(profile.id);
  const chatId = profile.chatId ?? telegramId;
  const authSource = profile.source ?? "telegram_mini_app";
  const rawUsername = profile.username
    ? profile.username.replace(/^@+/, "").trim()
    : null;
  const displayName =
    [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() ||
    rawUsername ||
    "Telegram foydalanuvchi";
  const safeUsername = rawUsername
    ? rawUsername.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase().slice(0, 30)
    : null;
  const fallbackEmail = `tg_${profile.id}@telegram.wortschatz.uz`;

  const existing = await admin
    .from("users")
    .select("id, email, is_blocked, source")
    .eq("telegram_id", telegramId)
    .maybeSingle();

  if (existing.data?.is_blocked) {
    throw new Error("Account blocked");
  }

  let email = existing.data?.email || fallbackEmail;
  let userId = existing.data?.id;
  let isNewUser = false;

  if (!userId) {
    const created = await admin.auth.admin.createUser({
      email: fallbackEmail,
      email_confirm: true,
      user_metadata: {
        name: displayName,
        full_name: displayName,
        avatar_url: profile.photo_url ?? null,
        username: rawUsername,
        telegram_username: rawUsername,
        telegram_id: telegramId,
        source: authSource,
        auth_provider: "telegram",
      },
    });
    if (created.error || !created.data.user) {
      const list = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const found = list.data.users.find((u) => u.email === fallbackEmail);
      if (!found) throw new Error("Unable to create Telegram user");
      userId = found.id;
      email = found.email ?? fallbackEmail;
    } else {
      userId = created.data.user.id;
      isNewUser = true;
    }
  }

  if (userId && rawUsername) {
    try {
      const currentAuth = await admin.auth.admin.getUserById(userId);
      const prevMeta = (currentAuth.data?.user?.user_metadata ?? {}) as Record<
        string,
        unknown
      >;
      await admin.auth.admin.updateUserById(userId, {
        user_metadata: {
          ...prevMeta,
          name: displayName,
          full_name: displayName,
          avatar_url: profile.photo_url ?? prevMeta.avatar_url ?? null,
          username: rawUsername,
          telegram_username: rawUsername,
          telegram_id: telegramId,
          auth_provider: "telegram",
        },
      });
    } catch {
      // Non-blocking metadata sync
    }
  }

  const nowIso = new Date().toISOString();
  const fullUpsert = await admin.from("users").upsert(
    {
      id: userId,
      telegram_id: telegramId,
      telegram_chat_id: chatId,
      auth_provider: "telegram",
      source: existing.data?.source ?? authSource,
      email,
      display_name: displayName,
      username: safeUsername,
      avatar_url: profile.photo_url ?? null,
      last_active_at: nowIso,
      notifications_enabled: true,
      bot_blocked: false,
    },
    { onConflict: "id" },
  );

  if (fullUpsert.error) {
    await admin.from("users").upsert(
      {
        id: userId,
        telegram_id: telegramId,
        auth_provider: "telegram",
        email,
        display_name: displayName,
        avatar_url: profile.photo_url ?? null,
      },
      { onConflict: "id" },
    );
  }

  const link = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  const tokenHash = link.data.properties?.hashed_token;
  if (link.error || !tokenHash) {
    throw new Error("Unable to issue session");
  }

  const client = await createClient();
  const verified = await client.auth.verifyOtp({
    token_hash: tokenHash,
    type: "magiclink",
  });
  if (verified.error) {
    throw new Error("Session verification failed");
  }

  const onboardingCompleted = await isUserOnboardingCompleted(userId);
  if (isNewUser) {
    void sendWelcomeBotMessage({
      userId,
      chatId,
      onboardingCompleted,
    });
  }

  return {
    userId,
    displayName,
    avatarUrl: profile.photo_url ?? null,
    isNewUser,
    onboardingCompleted,
  };
}
