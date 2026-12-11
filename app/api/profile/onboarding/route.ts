import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { appOrigin, jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { ONBOARDING_DONE_COOKIE } from "@/lib/auth/route-guard";
import { serverEnv } from "@/lib/env/server";
import { sendWelcomeBotMessage } from "@/lib/telegram/reengagement";

const LEVELS = ["A0", "A1", "A2", "B1", "B2", "placement"] as const;

const onboardingPatchSchema = z.object({
  onboarding_step: z.number().int().min(0).max(5).optional(),
  goal: z.string().trim().min(1).max(64).optional(),
  level: z.enum(LEVELS).optional(),
  daily_goal_minutes: z.number().int().min(5).max(120).optional(),
  reminder_time: z.string().trim().max(16).nullable().optional(),
  notifications_enabled: z.boolean().optional(),
  theme_mode: z.enum(["light", "dark", "system"]).optional(),
});

const onboardingCompleteSchema = z.object({
  goal: z.string().trim().min(1).max(64),
  level: z.enum(LEVELS),
  daily_goal_minutes: z.number().int().min(5).max(120),
  reminder_time: z.string().trim().max(16).nullable().optional(),
  notifications_enabled: z.boolean().optional(),
  theme_mode: z.enum(["light", "dark", "system"]).optional(),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          authenticated: false,
          onboardingCompleted: false,
          step: 0,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const admin = createAdmin();
    const results = await Promise.all([
      admin
        .from("profiles")
        .select(
          "goal, cefr_level, daily_goal_minutes, reminder_time, onboarding_completed, onboarding_step, notifications_enabled",
        )
        .eq("id", user.id)
        .maybeSingle(),
      admin
        .from("users")
        .select(
          "onboarding_step, onboarding_completed_at, telegram_chat_id, telegram_id, notifications_enabled",
        )
        .eq("id", user.id)
        .maybeSingle(),
      admin
        .from("learning_profiles")
        .select("purpose, level, daily_goal, completed_at")
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);
    let [profileRes, userRes] = results;
    const lpRes = results[2];

    // Legacy schema fallback when migration 202612080001 has not been applied yet
    if (profileRes.error) {
      profileRes = (await admin
        .from("profiles")
        .select(
          "goal, cefr_level, daily_goal_minutes, reminder_time, onboarding_completed",
        )
        .eq("id", user.id)
        .maybeSingle()) as typeof profileRes;
    }
    if (userRes.error) {
      userRes = (await admin
        .from("users")
        .select("telegram_id")
        .eq("id", user.id)
        .maybeSingle()) as typeof userRes;
    }

    const profile = profileRes.data;
    const uRow = userRes.data;
    const onboardingCompleted = Boolean(
      uRow?.onboarding_completed_at ||
      profile?.onboarding_completed ||
      lpRes.data?.completed_at,
    );
    const step = Math.min(
      4,
      Math.max(
        0,
        Number(uRow?.onboarding_step ?? profile?.onboarding_step ?? 0),
      ),
    );

    return NextResponse.json(
      {
        authenticated: true,
        onboardingCompleted,
        step,
        goal: profile?.goal ?? "move",
        level: profile?.cefr_level ?? "A0",
        dailyGoalMinutes: Number(
          profile?.daily_goal_minutes ?? lpRes.data?.daily_goal ?? 10,
        ),
        reminderTime: profile?.reminder_time ?? "19:00",
        notificationsEnabled:
          uRow?.notifications_enabled ?? profile?.notifications_enabled ?? true,
        telegramLinked: Boolean(uRow?.telegram_chat_id || uRow?.telegram_id),
        canLinkTelegram: Boolean(serverEnv.TELEGRAM_BOT_USERNAME),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }

  const parsed = onboardingPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Noto‘g‘ri ma’lumot" },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `onb-patch:${user.id}`, 60))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    const nowIso = new Date().toISOString();
    const d = parsed.data;

    const baseProfilePatch = {
      id: user.id,
      ...(d.goal !== undefined ? { goal: d.goal } : {}),
      ...(d.level !== undefined ? { cefr_level: d.level } : {}),
      ...(d.daily_goal_minutes !== undefined
        ? { daily_goal_minutes: d.daily_goal_minutes }
        : {}),
      ...(d.reminder_time !== undefined
        ? { reminder_time: d.reminder_time }
        : {}),
      ...(d.theme_mode !== undefined ? { theme_mode: d.theme_mode } : {}),
      updated_at: nowIso,
    };

    const [pUpsert] = await Promise.all([
      admin.from("profiles").upsert(
        {
          ...baseProfilePatch,
          ...(d.onboarding_step !== undefined
            ? { onboarding_step: d.onboarding_step }
            : {}),
          ...(d.notifications_enabled !== undefined
            ? { notifications_enabled: d.notifications_enabled }
            : {}),
        },
        { onConflict: "id" },
      ),
      admin
        .from("users")
        .update({
          ...(d.onboarding_step !== undefined
            ? { onboarding_step: d.onboarding_step }
            : {}),
          ...(d.notifications_enabled !== undefined
            ? { notifications_enabled: d.notifications_enabled }
            : {}),
          last_active_at: nowIso,
        })
        .eq("id", user.id),
    ]);

    if (pUpsert.error) {
      await admin
        .from("profiles")
        .upsert(baseProfilePatch, { onConflict: "id" });
    }

    return NextResponse.json(
      { ok: true, step: d.onboarding_step ?? null },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }

  const parsed = onboardingCompleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Noto‘g‘ri ma’lumot" },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: true, persisted: "guest" });
    }

    const admin = createAdmin();
    const nowIso = new Date().toISOString();
    const notificationsEnabled =
      parsed.data.notifications_enabled ?? parsed.data.reminder_time !== null;

    const baseProfileComplete = {
      id: user.id,
      goal: parsed.data.goal,
      cefr_level: parsed.data.level,
      daily_goal_minutes: parsed.data.daily_goal_minutes,
      reminder_time: parsed.data.reminder_time ?? null,
      theme_mode: parsed.data.theme_mode ?? "system",
      onboarding_completed: true,
      updated_at: nowIso,
    };

    let [{ error: profileErr }, { error: userErr }] = await Promise.all([
      admin.from("profiles").upsert(
        {
          ...baseProfileComplete,
          onboarding_step: 4,
          onboarding_completed_at: nowIso,
          notifications_enabled: notificationsEnabled,
        },
        { onConflict: "id" },
      ),
      admin
        .from("users")
        .update({
          onboarding_completed_at: nowIso,
          onboarding_step: 4,
          notifications_enabled: notificationsEnabled,
          last_active_at: nowIso,
        })
        .eq("id", user.id),
    ]);

    // Fallback if new migration columns haven't been run in production DB yet
    if (profileErr) {
      const legacyRes = await admin
        .from("profiles")
        .upsert(baseProfileComplete, { onConflict: "id" });
      profileErr = legacyRes.error;
    }
    if (userErr) {
      const legacyRes = await admin
        .from("users")
        .update({ onboarding_completed_at: nowIso, last_active_at: nowIso })
        .eq("id", user.id);
      userErr = legacyRes.error;
    }

    if (profileErr || userErr) {
      return NextResponse.json(
        { ok: false, error: (profileErr ?? userErr)!.message },
        { status: 500 },
      );
    }

    if (notificationsEnabled) {
      void sendWelcomeBotMessage({
        userId: user.id,
        onboardingCompleted: true,
      });
    }

    const response = NextResponse.json(
      { ok: true, persisted: "account" },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(ONBOARDING_DONE_COOKIE, user.id, {
      httpOnly: true,
      secure: appOrigin().startsWith("https:"),
      sameSite: "lax",
      path: "/",
      maxAge: 86400,
    });
    return response;
  } catch {
    return jsonError("unavailable", 503);
  }
}
