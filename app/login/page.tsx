import { Login } from "@/components/learning/auth";
import { serverEnv } from "@/lib/env/server";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <Login
      google={
        serverEnv.AUTH_GOOGLE_ENABLED === "true" &&
        !!serverEnv.SUPABASE_SERVICE_ROLE_KEY
      }
      telegram={
        !!serverEnv.TELEGRAM_BOT_TOKEN &&
        !!serverEnv.TELEGRAM_BOT_USERNAME &&
        !!serverEnv.SUPABASE_SERVICE_ROLE_KEY
      }
      failed={!!params.error}
    />
  );
}
