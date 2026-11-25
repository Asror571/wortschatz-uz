import { serverEnv } from "@/lib/env/server";
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicEnv } from "@/lib/env/public";
export async function createClient() {
  const store = await cookies();
  return createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookieOptions: { httpOnly: true, secure: new URL(serverEnv.APP_URL ?? "http://localhost:3000").protocol === "https:", sameSite: "lax", path: "/" },
      cookies: {
        getAll() {
          return store.getAll();
        },
        setAll(values) {
          try {
            values.forEach(({ name, value, options }) =>
              store.set(name, value, options),
            );
          } catch {
            /* Server components cannot write cookies; refresh belongs in the auth proxy (P2). */
          }
        },
      },
    },
  );
}
