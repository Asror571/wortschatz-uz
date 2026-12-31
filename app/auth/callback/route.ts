import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, rateLimit } from "@/lib/auth/http";
import { safeNext } from "@/lib/auth/telegram";

export async function GET(request: Request) {
  try {
    if (!(await rateLimit(request, "callback", 30))) throw new Error("rate");
    const params = new URL(request.url).searchParams;
    if (params.has("error")) {
      const value = params.get("error_code") ?? "provider_error";
      console.warn("social_auth_callback", {
        code: /^[a-z_]{1,80}$/.test(value) ? value : "provider_error",
      });
    }
    if (params.has("error") || params.getAll("code").length !== 1)
      throw new Error("callback");
    const code = params.get("code");
    if (!code) throw new Error("code");
    const client = await createClient();
    const jar = await cookies();
    const expected = jar.get("auth-link-user")?.value;
    jar.set("auth-link-user", "", { path: "/auth/callback", maxAge: 0 });
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error) throw error;
    if (expected && data.user?.id !== expected) {
      await client.auth.signOut({ scope: "local" });
      throw new Error("identity");
    }

    // Sync user profile (Google / Telegram) into public.users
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
          typeof appMeta.provider === "string" ? appMeta.provider : "google";
        const displayName =
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          null;
        const avatarUrl =
          (typeof meta.avatar_url === "string" && meta.avatar_url) ||
          (typeof meta.picture === "string" && meta.picture) ||
          null;
        const googleId =
          provider === "google" && typeof meta.sub === "string"
            ? meta.sub
            : null;

        const upsertRes = await admin.from("users").upsert(
          {
            id: data.user.id,
            auth_provider: provider,
            email: data.user.email ?? null,
            display_name: displayName,
            avatar_url: avatarUrl,
            google_id: googleId,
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
    console.error("auth_callback_failed", {
      message: err instanceof Error ? err.message : String(err),
      name: err instanceof Error ? err.name : undefined,
    });
    return NextResponse.redirect(`${appOrigin()}/login?error=auth`);
  }
}
