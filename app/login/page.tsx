import { redirect } from "next/navigation";
import { Login } from "@/components/learning/auth";
import { createClient } from "@/lib/supabase/server";
import { connectedProviders } from "@/lib/auth/social";
import { enabledProviders } from "@/lib/auth/providers";
import { serverEnv } from "@/lib/env/server";
import { isUserOnboardingCompleted } from "@/lib/auth/bot-deep-link";
import { safeNext } from "@/lib/auth/telegram";
import { createAdmin } from "@/lib/supabase/admin";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; manage?: string; bot?: string; next?: string }>;
}) {
  const params = await searchParams;
  const client = await createClient();
  const { data } = await client.auth.getUser();
  if (data.user && !params.manage && !params.bot && !params.error) {
    const done = await isUserOnboardingCompleted(data.user.id);
    if (!done) {
      redirect("/onboarding");
    }
    redirect(safeNext(params.next ?? "/"));
  }
  const botCodeEnabled = serverEnv.TELEGRAM_CODE_ENABLED === "true";
  const subject = data.user?.identities?.find(
    (i) => i.provider === "custom:telegram",
  )?.identity_data?.sub;
  let botCodeLinked = false;
  if (botCodeEnabled && typeof subject === "string") {
    const result = await createAdmin()
      .from("telegram_login_principals")
      .select("subject")
      .eq("subject", subject)
      .maybeSingle();
    botCodeLinked = !result.error && !!result.data;
  }
  return (
    <Login
      mode="login"
      nextPath={params.next}
      {...enabledProviders()}
      email={true}
      emailRegister={serverEnv.AUTH_EMAIL_ENABLED === "true"}
      connected={connectedProviders(data.user?.identities ?? [])}
      failed={!!params.error}
      botCodeEnabled={botCodeEnabled}
      botCodeLinked={botCodeLinked}
      botUsername={serverEnv.TELEGRAM_BOT_USERNAME}
    />
  );
}
