import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { mobileIdentity } from "@/lib/mobile/server";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";
import { localPilotEnabled } from "@/lib/pilot/config";
import { speakInput, speakState } from "@/lib/speak/schema";
import { closeExpiredRooms, roomToken, speakEnabled } from "@/lib/speak/server";
function nativePreview(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !localPilotEnabled()) return false;
  try {
    const u = new URL(origin);
    return (
      u.protocol === "http:" &&
      ["127.0.0.1", "localhost"].includes(u.hostname) &&
      u.port === "8088"
    );
  } catch {
    return false;
  }
}
function cors(request: Request): Record<string, string> {
  return nativePreview(request)
    ? {
        "Access-Control-Allow-Origin": request.headers.get("origin")!,
        Vary: "Origin",
      }
    : {};
}
export async function OPTIONS(request: Request) {
  return new Response(null, {
    status: nativePreview(request) ? 204 : 403,
    headers: {
      ...cors(request),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
    },
  });
}
export async function POST(request: Request) {
  const result = await handle(request);
  for (const [key, value] of Object.entries(cors(request)))
    result.headers.set(key, value);
  return result;
}
async function handle(request: Request) {
  const bearer = request.headers.has("authorization");
  if (
    !sameOrigin(request) &&
    !(bearer && (!request.headers.has("origin") || nativePreview(request)))
  )
    return jsonError("origin", 403);
  try {
    const identity = bearer ? await mobileIdentity(request) : null;
    const cookie = bearer ? null : await createClient();
    const user = bearer
      ? identity?.user
      : (await cookie!.auth.getUser()).data.user;
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `speak:${user.id}`, 90, 10000)))
      return jsonError("rateLimit", 429);
    const text = await request.text();
    if (Buffer.byteLength(text) > 2048) return jsonError("invalid", 413);
    const input = speakInput.safeParse(JSON.parse(text));
    if (!input.success) return jsonError("invalid", 400);
    const body = input.data;
    if (["join", "token"].includes(body.action) && !speakEnabled())
      return jsonError("unavailable", 503);
    const result = await createAdmin().rpc("speak_action", {
      p_user: user.id,
      p_action: body.action,
      p_level: body.action === "join" ? body.level : null,
      p_session: "session_id" in body ? body.session_id : null,
      p_reason: "reason" in body ? (body.reason ?? "other") : "other",
      p_rating: body.action === "feedback" ? body.rating : null,
    });
    if (result.error)
      return jsonError(
        result.error.message === "membership" ? "forbidden" : "unavailable",
        result.error.message === "membership" ? 403 : 503,
      );
    const raw = result.data as { waitlisted?: boolean };
    const status = speakState.parse(raw);
    let media: Partial<{ token: string; url: string }> = {};
    await closeExpiredRooms().catch(() => {});
    if (body.action === "token" && status.state === "matched")
      media = await roomToken(status);
    return Response.json(
      {
        status,
        waitlisted: raw.waitlisted === true,
        enabled: speakEnabled(),
        ...media,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
