import { serverEnv } from "@/lib/env/server";
import { createHash } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { emailAuthActionSchema, readAuthJson } from "@/lib/auth/email";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (!(await rateLimit(request, "email-auth", 10))) return jsonError("rateLimit", 429);
    let raw: unknown;
    try { raw = await readAuthJson(request); } catch { return jsonError("invalid", 400); }
    const parsed = emailAuthActionSchema.safeParse(raw);
    if (!parsed.success) return jsonError("invalid", 400);

    const client = await createClient();

    if (parsed.data.intent === "updatePassword") {
      const {
        data: { user },
      } = await client.auth.getUser();
      if (!user) return jsonError("unauthorized", 401);
      const { error } = await client.auth.updateUser({
        password: parsed.data.password,
      });
      if (error) return jsonError("passwordUpdateFailed", 400);
      const { isUserOnboardingCompleted } = await import("@/lib/auth/bot-deep-link");
      const done = await isUserOnboardingCompleted(user.id);
      return Response.json(
        { status: "passwordUpdated", redirectTo: done ? "/" : "/onboarding" },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const { email, intent } = parsed.data;
    const account = createHash("sha256").update(email.toLowerCase()).digest("hex");
    if (!(await rateLimit(request, `email-account:${account}`, 5, 5))) return jsonError("rateLimit", 429);

    if (intent === "forgot") {
      await client.auth
        .resetPasswordForEmail(email, {
          redirectTo: `${appOrigin()}/auth/callback?next=${encodeURIComponent("/auth/reset-password")}`,
        })
        .catch(() => null);
      // Always respond identically so password reset never leaks email existence
      return Response.json(
        { status: "resetSent" },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const { password } = parsed.data;
    if (intent === "register" && serverEnv.AUTH_EMAIL_ENABLED !== "true") return jsonError("unavailable", 503);
    const existing = await client.auth.getUser();
    if (existing.data.user) return jsonError("alreadySignedIn", 409);

    const result = intent === "register"
      ? await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${appOrigin()}/auth/callback` },
        })
      : await client.auth.signInWithPassword({ email, password });

    if (result.error) return jsonError("credentials", 400);

    if (intent === "login" && result.data.user) {
      try {
        const { createAdmin } = await import("@/lib/supabase/admin");
        const admin = createAdmin();
        const { data: uRow } = await admin
          .from("users")
          .select("is_blocked")
          .eq("id", result.data.user.id)
          .maybeSingle();

        if (uRow?.is_blocked) {
          await client.auth.signOut({ scope: "local" });
          return jsonError("blocked", 403);
        }

        await admin
          .from("users")
          .update({ last_active_at: new Date().toISOString() })
          .eq("id", result.data.user.id);
      } catch {
        // Non-blocking audit/activity sync when admin client isn't configured in unit tests
      }
      return Response.json(
        { status: "signedIn" },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    // Registration returns signedIn immediately if email confirmation is disabled in Supabase, otherwise confirmation.
    const status =
      intent === "register" && !result.data.session
        ? "confirmation"
        : "signedIn";
    return Response.json(
      { status },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch { return jsonError("unavailable", 503); }
}
