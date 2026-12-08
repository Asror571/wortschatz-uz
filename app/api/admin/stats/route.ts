import { staffIdentity } from "@/lib/admin/access";
import { jsonError } from "@/lib/auth/http";
import { statsSchema } from "@/lib/admin/resources";
export async function GET(request: Request) {
  try {
    const identity = await staffIdentity(request);
    if (
      !identity ||
      (identity.role !== "admin" && identity.role !== "super_admin")
    )
      return jsonError("forbidden", 403);
    const result = await identity.client.rpc("admin_content_stats");
    if (result.error) throw Error();
    return Response.json(statsSchema.parse(result.data), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
