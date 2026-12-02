import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { localPilotEnabled } from "@/lib/pilot/config";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!localPilotEnabled()) return jsonError("unavailable", 404);
  const hostname = new URL(request.url).hostname;
  const isLocalHost =
    ["localhost", "127.0.0.1", "[::1]", "0.0.0.0"].includes(hostname) ||
    hostname.startsWith("192.168.") ||
    hostname.startsWith("10.") ||
    hostname.startsWith("172.");
  if (!sameOrigin(request) || !isLocalHost)
    return jsonError("origin", 403);
  try {
    if (!(await rateLimit(request, "local-pilot", 30)))
      return jsonError("rateLimit", 429);
    const client = await createClient();
    const current = await client.auth.getUser();
    if (current.data.user)
      return Response.json(
        { ok: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    const admin = createAdmin();
    const email = `pilot.${randomUUID()}@auth.local.invalid`;
    const created = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      app_metadata: { local_pilot: true },
      user_metadata: { name: "Ichki sinov" },
    });
    if (created.error || !created.data.user)
      return jsonError("unavailable", 503);
    const id = created.data.user.id;
    try {
      const profile = await admin
        .from("users")
        .update({ auth_provider: "local_pilot", display_name: "Ichki sinov" })
        .eq("id", id);
      if (profile.error) throw profile.error;
      const link = await admin.auth.admin.generateLink({
        type: "magiclink",
        email,
      });
      if (link.error || link.data.user.id !== id) throw new Error("link");
      const session = await client.auth.verifyOtp({
        token_hash: link.data.properties.hashed_token,
        type: "magiclink",
      });
      if (session.error) throw session.error;
    } catch {
      await admin.auth.admin.deleteUser(id);
      return jsonError("unavailable", 503);
    }
    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
