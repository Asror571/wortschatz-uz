import { readAuthJson } from "@/lib/auth/email";
import { cookies } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, sameOrigin, rateLimit, jsonError } from "@/lib/auth/http";
import { enabledProviders } from "@/lib/auth/providers";
import { providerId, socialProviderSchema, socialIntentSchema } from "@/lib/auth/social";

export async function POST(request: Request, context: { params: Promise<{ provider: string }> }) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const provider = socialProviderSchema.safeParse((await context.params).provider);
  if (!provider.success) return jsonError("provider", 404);
  if (!enabledProviders()[provider.data]) return jsonError("unavailable", 503);
  try {
    if (!(await rateLimit(request, "social-auth"))) return jsonError("rateLimit", 429);
    let body: unknown;
    try { body = await readAuthJson(request); } catch { return jsonError("invalid", 400); }
    const parsed = z.object({ intent: socialIntentSchema }).strict().safeParse(body);
    if (!parsed.success) return jsonError("invalid", 400);
    const client = await createClient();
    const { data: { user }, error: userError } = await client.auth.getUser();
    if (parsed.data.intent === "link" && (userError || !user)) return jsonError("unauthorized", 401);
    if (parsed.data.intent === "login" && user) return jsonError("already_signed_in", 409);
    const credentials = { provider: providerId(provider.data), options: {
      redirectTo: `${appOrigin()}/auth/callback`, skipBrowserRedirect: true,
    } };
    const { data, error } = parsed.data.intent === "link"
      ? await client.auth.linkIdentity(credentials)
      : await client.auth.signInWithOAuth(credentials);
    if (error || !data.url) return jsonError("auth", 400);
    const jar = await cookies();
    jar.set("auth-link-user", parsed.data.intent === "link" ? user!.id : "", {
      httpOnly: true, secure: appOrigin().startsWith("https:"), sameSite: "lax",
      path: "/auth/callback", maxAge: parsed.data.intent === "link" ? 600 : 0,
    });
    return Response.json({ url: data.url }, { headers: { "Cache-Control": "no-store" } });
  } catch { return jsonError("auth", 400); }
}
