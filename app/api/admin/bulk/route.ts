import { staffIdentity } from "@/lib/admin/access";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
import { bulkInput } from "@/lib/admin/resources";
export async function POST(request: Request) {
  if (
    (!request.headers.has("authorization") || request.headers.has("origin")) &&
    !sameOrigin(request)
  )
    return jsonError("origin", 403);
  try {
    const identity = await staffIdentity(request);
    if (!identity || identity.role === "editor")
      return jsonError("forbidden", 403);
    if (!(await rateLimit(request, `bulk:${identity.user.id}`, 10)))
      return jsonError("rateLimit", 429);
    const text = await request.text();
    if (Buffer.byteLength(text) > 15000) return jsonError("invalid", 413);
    const input = bulkInput.safeParse(JSON.parse(text));
    if (!input.success) return jsonError("invalid", 400);
    const result = await identity.client.rpc("bulk_approve_content", {
      p_items: input.data.items,
      p_lesson: input.data.lektion,
      p_reason: input.data.reason,
    });
    if (result.error)
      return jsonError(
        result.error.code === "42501" ? "forbidden" : "invalid",
        result.error.code === "42501" ? 403 : 400,
      );
    return Response.json(
      { status: result.data },
      {
        status: result.data === "conflict" ? 409 : 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return jsonError("invalid", 400);
  }
}
