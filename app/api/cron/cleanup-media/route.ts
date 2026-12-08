import { NextRequest, NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/admin";
import { staffIdentity } from "@/lib/admin/access";
import { sameOrigin } from "@/lib/auth/http";
import { constantTimeSecretMatch } from "@/lib/security/request";

async function isAuthorizedCronOrAdmin(request: Request): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") ?? "";
  if (cronSecret && constantTimeSecretMatch(authHeader, `Bearer ${cronSecret}`)) {
    return true;
  }
  const identity = await staffIdentity(request).catch(() => null);
  if (
    identity &&
    (identity.role === "admin" || identity.role === "super_admin") &&
    sameOrigin(request)
  ) {
    return true;
  }
  return false;
}

/**
 * 30-day retention cleanup cron endpoint:
 * Deletes essays and speaking audio records older than 30 days.
 */
export async function POST(request: NextRequest) {
  if (!(await isAuthorizedCronOrAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const admin = createAdmin();
    const cutoff = new Date(Date.now() - 30 * 86_400_000).toISOString();

    const { data: essayRpcCount } = await admin.rpc("cleanup_expired_ai_media");
    await admin
      .from("speaking_submissions")
      .delete()
      .lt("created_at", cutoff);

    return NextResponse.json({
      ok: true,
      cutoff,
      deletedEssays: essayRpcCount ?? 0,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cleanup failed or DB not connected" },
      { status: 500 },
    );
  }
}
