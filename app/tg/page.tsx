import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isUserOnboardingCompleted } from "@/lib/auth/bot-deep-link";
import { createClient } from "@/lib/supabase/server";

// Code-split: an unauthenticated Mini App launch never needs CleanHome's
// roadmap curriculum data, and an authenticated one never needs TgAuthGate.
const CleanHome = dynamic(() =>
  import("@/components/home/clean-home").then((mod) => mod.CleanHome),
);
const TgAuthGate = dynamic(() =>
  import("@/components/telegram/tg-auth-gate").then((mod) => mod.TgAuthGate),
);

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
