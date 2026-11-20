import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "../env/public";
import { z } from "zod";
/** Native requests use validated bearer identity; cookies and supplied user IDs are ignored. */
export async function mobileIdentity(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  if (auth.length > 8192 || !/^Bearer [A-Za-z0-9._-]+$/.test(auth)) return null;
  const token = auth.slice(7);
  const client = createClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: { headers: { Authorization: auth } },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
  const { data, error } = await client.auth.getUser(token);
  return !error && data.user ? { user: data.user, client } : null;
}
export const goalSchema = z.object({
  settings: z
    .object({
      daily_goal: z
        .union([z.literal(5), z.literal(10), z.literal(20)])
        .optional(),
    })
    .passthrough(),
});
