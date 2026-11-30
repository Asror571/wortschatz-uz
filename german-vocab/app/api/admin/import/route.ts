import { readAdminBody } from "@/lib/admin/body";
import { createHash } from "node:crypto";
import { z } from "zod";
import { contentAccess, staffIdentity } from "@/lib/admin/access";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
import { inspectCSV } from "@/lib/admin/csv";
import { intakeInput, intakeMeta } from "@/lib/admin/resources";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const identity = await staffIdentity(request);
    if (!identity) return jsonError("forbidden", 403);
    const id = new URL(request.url).searchParams.get("id");
    if (id) {
      if (!z.uuid().safeParse(id).success) return jsonError("invalid", 400);
      const result = await identity.client
        .from("content_import_batches")
        .select("*")
        .eq("id", id)
        .single();
      if (result.error) return jsonError("missing", 404);
      const preview = inspectCSV(result.data.raw_csv);
      return Response.json(
        {
          ...intakeMeta.parse(result.data),
          preview: { ...preview, rows: preview.rows.slice(0, 50) },
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    const result = await identity.client
      .from("content_import_batches")
      .select("id,filename,sha256,row_count,created_at,status,license_status")
      .order("created_at", { ascending: false })
      .limit(50);
    if (result.error) throw Error();
    return Response.json(z.array(intakeMeta).parse(result.data), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
export async function POST(request: Request) {
  if (
    (!request.headers.has("authorization") || request.headers.has("origin")) &&
    !sameOrigin(request)
  )
    return jsonError("origin", 403);
  try {
    const raw = await readAdminBody(request, 1500000);
    if (raw === null) return jsonError("fileTooLarge", 413);
    const parsed = intakeInput.safeParse(JSON.parse(raw));
    if (!parsed.success) return jsonError("invalid", 400);
    const input = parsed.data;
    const identity = await contentAccess(request);
    if (!identity) return jsonError("forbidden", 403);
    if (Buffer.byteLength(input.csv) > 1048576)
      return jsonError("fileTooLarge", 413);
    let preview;
    try {
      preview = inspectCSV(input.csv);
    } catch (e) {
      return jsonError(e instanceof Error ? e.message : "invalid", 400);
    }
    const sha256 = createHash("sha256").update(input.csv, "utf8").digest("hex");
    if (input.action === "preview")
      return Response.json(
        { sha256, ...preview, rows: preview.rows.slice(0, 50) },
        { headers: { "Cache-Control": "no-store" } },
      );
    if (
      identity.readonly ||
      !identity.user ||
      !["editor", "admin"].includes(identity.role)
    )
      return jsonError("forbidden", 403);
    if (!input.confirmed || !input.reason || input.expected_sha256 !== sha256)
      return jsonError("previewMismatch", 400);
    if (!(await rateLimit(request, `intake:${identity.user.id}`, 10)))
      return jsonError("rateLimit", 429);
    const result = await identity.client.rpc("stage_content_csv", {
      p_filename: input.filename,
      p_csv: input.csv,
      p_sha256: sha256,
      p_count: preview.total,
      p_reason: input.reason,
    });
    if (result.error)
      return jsonError(
        result.error.code === "42501" ? "forbidden" : "invalid",
        result.error.code === "42501" ? 403 : 400,
      );
    return Response.json(result.data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return jsonError("invalid", 400);
  }
}
