import { createClient } from "@/lib/supabase/server";
import { appOrigin, jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { serverEnv } from "@/lib/env/server";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  if (serverEnv.AUTH_GOOGLE_ENABLED !== "true")
    return jsonError("unavailable", 503);
  try {
    if (!(await rateLimit(request, "google")))
      return jsonError("rateLimit", 429);
    const client = await createClient();
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${appOrigin()}/auth/callback` },
    });
    if (error || !data.url) return jsonError("auth", 400);
    return Response.json(
      { url: data.url },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
