import { createClient } from "@/lib/supabase/server";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (!(await rateLimit(request, "logout", 30)))
      return jsonError("rateLimit", 429);
    const client = await createClient();
    const { error } = await client.auth.signOut();
    return error ? jsonError("auth", 400) : Response.json({ ok: true });
  } catch {
    return jsonError("unavailable", 503);
  }
}
