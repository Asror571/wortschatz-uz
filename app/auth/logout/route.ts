import { createClient } from "@/lib/supabase/server";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (!(await rateLimit(request, "logout", 30)))
      return jsonError("rateLimit", 429);
    const client = await createClient();
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) {
      console.warn("auth_logout_failed", { code: error.code ?? "auth", status: error.status ?? 0 });
      return jsonError("auth", 400);
    }
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return jsonError("unavailable", 503);
  }
}
