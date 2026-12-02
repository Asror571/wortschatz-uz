import "server-only";
import { createClient } from "../supabase/server";
import { mobileIdentity } from "../mobile/server";
import { z } from "zod";
export async function staffIdentity(request: Request) {
  const bearer = request.headers.has("authorization");
  const native = bearer ? await mobileIdentity(request) : null;
  if (bearer && !native) return null;
  const client = native?.client ?? (await createClient());
  const user = native?.user ?? (await client.auth.getUser()).data.user;
  if (!user) return null;
  const { data, error } = await client
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();
  const role = z
    .enum(["editor", "reviewer", "admin", "super_admin"])
    .safeParse(data?.role);
  return !error && role.success ? { client, user, role: role.data } : null;
}

/** Vocabulary-only local preview; never used to authorize writes or account statistics. */
export async function contentAccess(request: Request) {
  const identity = await staffIdentity(request);
  if (identity) return { ...identity, readonly: false as const };
  const { localPilotEnabled } = await import("../pilot/config");
  if (
    request.headers.has("authorization") ||
    !localPilotEnabled() ||
    !["localhost", "127.0.0.1", "[::1]"].includes(new URL(request.url).hostname)
  )
    return null;
  const { createAdmin } = await import("../supabase/admin");
  return {
    client: createAdmin(),
    user: null,
    role: null,
    readonly: true as const,
  };
}
