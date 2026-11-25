import { serverEnv } from "@/lib/env/server";
import { createHash } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { emailCredentials, readAuthJson } from "@/lib/auth/email";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (!(await rateLimit(request, "email-auth", 10))) return jsonError("rateLimit", 429);
    let raw: unknown;
    try { raw = await readAuthJson(request); } catch { return jsonError("invalid", 400); }
    const parsed = emailCredentials.safeParse(raw);
    if (!parsed.success) return jsonError("invalid", 400);
    const { email, password, intent } = parsed.data;
    if (intent === "register" && serverEnv.AUTH_EMAIL_ENABLED !== "true") return jsonError("unavailable", 503);
    const account = createHash("sha256").update(email.toLowerCase()).digest("hex");
    if (!(await rateLimit(request, `email-account:${account}`, 5, 5))) return jsonError("rateLimit", 429);
    const client = await createClient();
    const existing = await client.auth.getUser();
    if (existing.data.user) return jsonError("alreadySignedIn", 409);
    const result = intent === "register"
      ? await client.auth.signUp({ email, password, options: { emailRedirectTo: `${appOrigin()}/auth/callback` } })
      : await client.auth.signInWithPassword({ email, password });
    if (result.error) return jsonError("credentials", 400);
    // Registration always has the same response, including obfuscated existing-user results.
    return Response.json({ status: intent === "register" ? "confirmation" : "signedIn" }, { headers: { "Cache-Control": "no-store" } });
  } catch { return jsonError("unavailable", 503); }
}
