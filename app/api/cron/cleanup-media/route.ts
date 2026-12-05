import { NextRequest, NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/admin";

/**
 * 30-day retention cleanup cron endpoint:
 * Deletes essays and speaking audio records older than 30 days.
 */
export async function POST(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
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
