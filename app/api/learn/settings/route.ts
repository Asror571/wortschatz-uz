import { preferenceInputSchema } from "@/lib/preferences/schema";
import { settingsSchema } from "@/lib/learning/schema";
import { currentUser } from "@/lib/learning/server";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const parsed = preferenceInputSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return jsonError("validation", 400);
  try {
    const { client, user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `preferences:${user.id}`, 30)))
      return jsonError("rateLimit", 429);
    const { data, error } = await client.rpc("save_preferences", {
      p_settings: parsed.data,
    });
    if (error) return jsonError("save", 503);
    return Response.json(
      { settings: settingsSchema.parse(data) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
