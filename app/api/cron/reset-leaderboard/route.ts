import { NextRequest, NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const admin = createAdmin();
    const { data } = await admin.rpc("reset_weekly_leaderboard");
    return NextResponse.json({ ok: true, resetCount: data ?? 0 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Leaderboard reset failed" },
      { status: 500 },
    );
  }
}
