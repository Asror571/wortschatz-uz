import "server-only";
import { createAdmin } from "@/lib/supabase/admin";
import { constantTimeSecretMatch } from "@/lib/security/request";

/**
 * Vercel's own vercel.json crons have not been invoking these routes in
 * production (confirmed: runtime logs show zero vercel-originated requests
 * across multiple scheduled windows, and the daily Telegram re-engagement
 * job has never sent a single notification despite eligible recipients).
 * Supabase's pg_cron now calls these routes directly as a second trigger.
 * It authenticates with a token generated server-side and stored in
 * `cron_trigger_tokens` (service-role only, RLS-locked) — nobody ever
 * types or copies it, unlike CRON_SECRET.
 */
export async function isAuthorizedPgCronCall(
  request: Request,
): Promise<boolean> {
  const authHeader = request.headers.get("authorization") ?? "";
  const bearer = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : "";
  if (!bearer) return false;

  try {
    const admin = createAdmin();
    const { data } = await admin
      .from("cron_trigger_tokens")
      .select("token")
      .eq("id", "pg_cron")
      .maybeSingle();
    return Boolean(data?.token && constantTimeSecretMatch(bearer, data.token));
  } catch {
    return false;
  }
}

export async function isAuthorizedCronCall(request: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") ?? "";
  if (secret && constantTimeSecretMatch(authHeader, `Bearer ${secret}`)) {
    return true;
  }
  return isAuthorizedPgCronCall(request);
}
