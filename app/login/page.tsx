import { Login } from "@/components/learning/auth";
import { createClient } from "@/lib/supabase/server";
import { connectedProviders } from "@/lib/auth/social";
import { enabledProviders } from "@/lib/auth/providers";
import { serverEnv } from "@/lib/env/server";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const client = await createClient();
  const { data } = await client.auth.getUser();
  return (
    <Login
      {...enabledProviders()}
      connected={connectedProviders(data.user?.identities ?? [])}
      failed={!!params.error}
      botCodeEnabled={serverEnv.TELEGRAM_CODE_ENABLED === "true"}
    />
  );
}
