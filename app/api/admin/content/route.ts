import { access } from "node:fs/promises";
import { join } from "node:path";
import { publicEnv } from "@/lib/env/public";
import { staffIdentity } from "@/lib/admin/access";
import { createAdmin } from "@/lib/supabase/admin";
import { localPilotEnabled } from "@/lib/pilot/config";
import { readPages } from "@/lib/learning/pagination";
import { actionSchema, workspaceSchema } from "@/lib/admin/schema";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const identity = await staffIdentity(request);
    const preview =
      !identity &&
      !request.headers.has("authorization") &&
      localPilotEnabled() &&
      ["localhost", "127.0.0.1", "[::1]"].includes(
        new URL(request.url).hostname,
      );
    if (!identity && !preview) return jsonError("forbidden", 403);
    // Local read-only preview contains vocabulary only; reports/audit are staff-only.
    const client = identity?.client ?? createAdmin();
    const [words, proposals, reports, audit] = await Promise.all([
      readPages((from, to) =>
        client.from("words").select("*").order("id").range(from, to),
      ),
      readPages((from, to) =>
        client
          .from("word_proposals")
          .select("*")
          .order("word_id")
          .range(from, to),
      ),
      identity
        ? client
            .from("reports")
            .select("id,word_id,reason,comment,status,created_at")
            .order("created_at", { ascending: false })
            .limit(100)
        : Promise.resolve({ data: [], error: null }),
      identity && identity.role !== "editor"
        ? client
            .from("audit_log")
            .select("*")
            .order("id", { ascending: false })
            .limit(60)
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (words.error || proposals.error || reports.error || audit.error)
      throw Error("workspace");
    return Response.json(
      workspaceSchema.parse({
        role: identity?.role ?? null,
        readonly: !identity,
        words: words.data,
        proposals: proposals.data,
        reports: reports.data,
        audit: audit.data,
      }),
      {
        headers: { "Cache-Control": "no-store", Vary: "Cookie, Authorization" },
      },
    );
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
    const identity = await staffIdentity(request);
    if (!identity) return jsonError("forbidden", 403);
    if (!(await rateLimit(request, `content:${identity.user.id}`, 40)))
      return jsonError("rateLimit", 429);
    const body = await request.text();
    if (Buffer.byteLength(body) > 30000) return jsonError("invalid", 413);
    const parsed = actionSchema.safeParse(JSON.parse(body));
    if (!parsed.success) return jsonError("invalid", 400);
    const input = parsed.data;
    if (input.action === "publish" && identity.role === "admin") {
      const record = await identity.client
        .from("words")
        .select("image_url,license_status,audio_word_url")
        .eq("id", input.id)
        .single();
      if (record.error || !record.data) return jsonError("invalid", 400);
      if (record.data.license_status !== "internal_only") {
        if (record.data.image_url) {
          if (
            !/^\/vocabulary\/[a-zA-Z0-9/_-]+\.(png|webp|jpg)$/.test(
              record.data.image_url,
            )
          )
            return jsonError("invalid", 400);
          try {
            await access(
              join(process.cwd(), "public", record.data.image_url.slice(1)),
            );
          } catch {
            return jsonError("mediaMissing", 400);
          }
        }
        if (!record.data.audio_word_url) return jsonError("mediaMissing", 400);
        const audio = await identity.client.storage
          .from("vocabulary-audio")
          .createSignedUrl(record.data.audio_word_url, 60);
        if (
          audio.error ||
          new URL(audio.data.signedUrl).origin !==
            new URL(publicEnv.NEXT_PUBLIC_SUPABASE_URL).origin
        )
          return jsonError("mediaMissing", 400);
        const probe = await fetch(audio.data.signedUrl, {
          method: "HEAD",
          redirect: "error",
          signal: AbortSignal.timeout(5000),
        });
        if (
          !probe.ok ||
          !probe.headers.get("content-type")?.startsWith("audio/")
        )
          return jsonError("mediaMissing", 400);
      }
    }

    const { data, error } = await identity.client.rpc("review_content_word", {
      p_word_id: input.id,
      p_revision: input.revision,
      p_action: input.action,
      p_data: "data" in input ? input.data : {},
      p_reason: input.reason,
    });
    if (error)
      return jsonError(
        error.code === "42501" ? "forbidden" : "invalid",
        error.code === "42501" ? 403 : 400,
      );
    return Response.json(
      { status: data },
      {
        status: data === "conflict" ? 409 : 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
