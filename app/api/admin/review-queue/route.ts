import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import initialQueueRaw from "@/data/review_queue.json";
import { createClient } from "@/lib/supabase/server";
import { localPilotEnabled } from "@/lib/pilot/config";

export interface ReviewQueueItem {
  id: string;
  lemma: string;
  article: "der" | "die" | "das" | null;
  plural: string | null;
  pos: string;
  cefr: "A0" | "A1" | "A2" | "B1" | "B2" | "C1";
  ipa: string | null;
  frequency_rank: number | null;
  translation_uz: string;
  pronunciation_uz: string | null;
  example_de: string | null;
  example_uz: string | null;
  audio_url: string | null;
  wiktionary_mismatch_reason: string | null;
  status: "draft" | "verified" | "rejected";
  source: string;
  license: string;
  updated_at: string;
}

const patchSchema = z.object({
  id: z.string().min(1),
  action: z.enum(["approve", "reject", "edit"]),
  article: z.enum(["der", "die", "das"]).nullable().optional(),
  plural: z.string().max(120).nullable().optional(),
  translation_uz: z.string().min(1).max(300).optional(),
  pronunciation_uz: z.string().max(300).nullable().optional(),
  example_de: z.string().max(400).nullable().optional(),
  example_uz: z.string().max(400).nullable().optional(),
});

// In-memory runtime store initialized from data/review_queue.json for local/fallback operation
const memoryQueue: ReviewQueueItem[] = (
  (initialQueueRaw as { items?: ReviewQueueItem[] }).items ?? []
).map((item) => ({ ...item }));

import { staffIdentity } from "@/lib/admin/access";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

async function assertAdminOrPilot(request?: Request): Promise<boolean> {
  if (localPilotEnabled()) return true;
  if (request) {
    const identity = await staffIdentity(request);
    if (
      identity &&
      (identity.role === "admin" || identity.role === "super_admin")
    ) {
      return true;
    }
  }
  try {
    const client = await createClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return false;
    const { data: profile } = await client
      .from("users")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    return profile?.role === "admin" || profile?.role === "super_admin";
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const allowed = await assertAdminOrPilot(request);
  if (!allowed) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }

  const statusFilter = request.nextUrl.searchParams.get("status");
  const onlyMismatches = request.nextUrl.searchParams.get("mismatches") === "1";

  let items = [...memoryQueue];
  if (
    statusFilter === "draft" ||
    statusFilter === "verified" ||
    statusFilter === "rejected"
  ) {
    items = items.filter((i) => i.status === statusFilter);
  }
  if (onlyMismatches) {
    items = items.filter((i) => Boolean(i.wiktionary_mismatch_reason));
  }

  return NextResponse.json({
    items,
    counts: {
      total: memoryQueue.length,
      draft: memoryQueue.filter((i) => i.status === "draft").length,
      verified: memoryQueue.filter((i) => i.status === "verified").length,
      rejected: memoryQueue.filter((i) => i.status === "rejected").length,
      mismatches: memoryQueue.filter((i) => Boolean(i.wiktionary_mismatch_reason))
        .length,
    },
  });
}

export async function PATCH(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const allowed = await assertAdminOrPilot(request);
  if (!allowed) {
    return NextResponse.json({ error: "Ruxsat yo‘q" }, { status: 403 });
  }
  if (!(await rateLimit(request, "admin-review-queue", 60))) {
    return jsonError("rateLimit", 429);
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Noto‘g‘ri ma’lumot yuborildi" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const idx = memoryQueue.findIndex((i) => i.id === data.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Yozuv topilmadi" }, { status: 404 });
  }

  const current = memoryQueue[idx];
  const updated: ReviewQueueItem = {
    ...current,
    article: data.article !== undefined ? data.article : current.article,
    plural: data.plural !== undefined ? data.plural : current.plural,
    translation_uz: data.translation_uz ?? current.translation_uz,
    pronunciation_uz:
      data.pronunciation_uz !== undefined
        ? data.pronunciation_uz
        : current.pronunciation_uz,
    example_de:
      data.example_de !== undefined ? data.example_de : current.example_de,
    example_uz:
      data.example_uz !== undefined ? data.example_uz : current.example_uz,
    wiktionary_mismatch_reason:
      data.action === "approve" || data.article !== undefined
        ? null
        : current.wiktionary_mismatch_reason,
    status:
      data.action === "approve"
        ? "verified"
        : data.action === "reject"
          ? "rejected"
          : current.status,
    updated_at: new Date().toISOString(),
  };

  memoryQueue[idx] = updated;
  return NextResponse.json({ item: updated });
}
