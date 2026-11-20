import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "../env/public";
import { serverEnv } from "../env/server";
export function createAdmin() {
  if (!serverEnv.SUPABASE_SERVICE_ROLE_KEY)
    throw new Error("Server configuration unavailable");
  return createClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
