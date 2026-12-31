import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, rateLimit } from "@/lib/auth/http";
import { safeNext } from "@/lib/auth/telegram";

const VALID_TYPES: EmailOtpType[] = [
  "signup",
  "email",
  "email_change",
  "recovery",
  "invite",
];

export async function GET(request: Request) {
  try {
    if (!(await rateLimit(request, "confirm", 30))) throw new Error("rate");
    const params = new URL(request.url).searchParams;
    const tokenHash = params.get("token_hash");
    const typeParam = params.get("type");
    if (!tokenHash || !typeParam) throw new Error("params");
    if (!VALID_TYPES.includes(typeParam as EmailOtpType))
      throw new Error("type");
    const type = typeParam as EmailOtpType;
    const client = await createClient();
    const jar = await cookies();
    const expected = jar.get("auth-link-user")?.value;
    jar.set("auth-link-user", "", { path: "/auth/callback", maxAge: 0 });
    const { data, error } = await client.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) throw error;
    if (expected && data.user?.id !== expected) {
      await client.auth.signOut({ scope: "local" });
      throw new Error("identity");
    }
    // Sync user profile into public.users, same as /auth/callback
    if (data.user) {
      try {
        const { createAdmin } = await import("@/lib/supabase/admin");
        const admin = createAdmin();
        const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
        const appMeta = (data.user.app_metadata ?? {}) as Record<
          string,
          unknown
        >;
        const provider =
          typeof appMeta.provider === "string" ? appMeta.provider : "email";
        const displayName =
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          null;
        const avatarUrl =
          (typeof meta.avatar_url === "string" && meta.avatar_url) ||
          (typeof meta.picture === "string" && meta.picture) ||
          null;
        const upsertRes = await admin.from("users").upsert(
          {
            id: data.user.id,
            auth_provider: provider,
            email: data.user.email ?? null,
            display_name: displayName,
            avatar_url: avatarUrl,
            last_active_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        );
        if (upsertRes.error) {
          await admin.from("users").upsert(
            {
              id: data.user.id,
              auth_provider: provider,
              email: data.user.email ?? null,
              display_name: displayName,
            },
            { onConflict: "id" },
          );
        }
      } catch {
        // Trigger handle_new_user already provisions the base row
      }
    }
    const requestedNext = safeNext(params.get("next"));
    if (requestedNext === "/auth/reset-password") {
      return NextResponse.redirect(`${appOrigin()}/auth/reset-password`);
    }
    return NextResponse.redirect(`${appOrigin()}/auth/complete`);
  } catch (err) {
    console.error("auth_confirm_failed", {
      message: err instanceof Error ? err.message : String(err),
      name: err instanceof Error ? err.name : undefined,
    });
    return NextResponse.redirect(`${appOrigin()}/login?error=auth`);
  }
}
