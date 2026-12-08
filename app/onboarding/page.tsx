import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/flow";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { serverEnv } from "@/lib/env/server";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const params = await searchParams;
  const client = await createClient();
  const { data } = await client.auth.getUser();
  if (!data.user) {
    redirect("/register?next=/onboarding");
  }

  let initialState: {
    step: number;
    goal: string;
    level: "A0" | "A1" | "A2" | "B1" | "B2" | "placement";
    dailyGoalMinutes: 5 | 10 | 20;
    reminderTime: string;
    notificationsEnabled: boolean;
    telegramLinked: boolean;
    canLinkTelegram: boolean;
  } = {
    step: 0,
    goal: "move",
    level: "A0",
    dailyGoalMinutes: 10,
    reminderTime: "19:00",
    notificationsEnabled: true,
    telegramLinked: false,
    canLinkTelegram: Boolean(serverEnv.TELEGRAM_BOT_USERNAME),
  };

  try {
    const admin = createAdmin();
    const results = await Promise.all([
      admin
        .from("profiles")
        .select(
          "goal, cefr_level, daily_goal_minutes, reminder_time, onboarding_completed, onboarding_step, notifications_enabled",
        )
        .eq("id", data.user.id)
        .maybeSingle(),
      admin
        .from("users")
        .select(
          "onboarding_step, onboarding_completed_at, telegram_chat_id, telegram_id, notifications_enabled",
        )
        .eq("id", data.user.id)
        .maybeSingle(),
      admin
        .from("learning_profiles")
        .select("completed_at, daily_goal")
        .eq("user_id", data.user.id)
        .maybeSingle(),
    ]);
    let [profileRes, userRes] = results;
    const lpRes = results[2];

    if (profileRes.error) {
      profileRes = (await admin
        .from("profiles")
        .select(
          "goal, cefr_level, daily_goal_minutes, reminder_time, onboarding_completed",
        )
        .eq("id", data.user.id)
        .maybeSingle()) as typeof profileRes;
    }
    if (userRes.error) {
      userRes = (await admin
        .from("users")
        .select("telegram_id")
        .eq("id", data.user.id)
        .maybeSingle()) as typeof userRes;
    }

    const profile = profileRes.data;
    const uRow = userRes.data;
    const done = Boolean(
      uRow?.onboarding_completed_at ||
        profile?.onboarding_completed ||
        lpRes.data?.completed_at,
    );
    if (done && params.edit !== "1") {
      redirect("/");
    }

    const rawLevel = profile?.cefr_level;
    const validLevel =
      rawLevel === "A0" ||
      rawLevel === "A1" ||
      rawLevel === "A2" ||
      rawLevel === "B1" ||
      rawLevel === "B2" ||
      rawLevel === "placement"
        ? rawLevel
        : "A0";
    const rawDaily = Number(profile?.daily_goal_minutes ?? 10);
    const validDaily: 5 | 10 | 20 =
      rawDaily <= 5 ? 5 : rawDaily >= 20 ? 20 : 10;

    initialState = {
      step: Math.min(
        4,
        Math.max(
          0,
          Number(uRow?.onboarding_step ?? profile?.onboarding_step ?? 0),
        ),
      ),
      goal: profile?.goal || "move",
      level: validLevel,
      dailyGoalMinutes: validDaily,
      reminderTime: profile?.reminder_time ?? "19:00",
      notificationsEnabled:
        uRow?.notifications_enabled ?? profile?.notifications_enabled ?? true,
      telegramLinked: Boolean(uRow?.telegram_chat_id || uRow?.telegram_id),
      canLinkTelegram: Boolean(serverEnv.TELEGRAM_BOT_USERNAME),
    };
  } catch {
    // Graceful defaults if profile tables aren't yet created
  }

  return <OnboardingFlow initial={initialState} />;
}
