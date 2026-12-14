import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CleanHome } from "@/components/home/clean-home";
import { TgAuthGate } from "@/components/telegram/tg-auth-gate";
import { isUserOnboardingCompleted } from "@/lib/auth/bot-deep-link";
import { createClient } from "@/lib/supabase/server";

/**
 * Telegram Mini App entry point (/tg).
 * Strictly requires an authenticated account before rendering CleanHome;
 * unauthenticated Telegram Mini App launches see TgAuthGate while
 * TelegramMiniAppProvider verifies initData.
 */
export default async function TelegramMiniAppPage() {
  const cookieStore = await cookies();
  let isAuthenticated = false;
  let onboardingCompleted = true;

  if (cookieStore.getAll().some((c) => c.name.startsWith("sb-"))) {
    try {
      const client = await createClient();
      const { data } = await client.auth.getUser();
      if (data.user) {
        isAuthenticated = true;
        onboardingCompleted = await isUserOnboardingCompleted(data.user.id);
      }
    } catch {
      isAuthenticated = false;
    }
  }

  if (isAuthenticated && !onboardingCompleted) {
    redirect("/onboarding");
  }

  return isAuthenticated ? <CleanHome /> : <TgAuthGate />;
}
