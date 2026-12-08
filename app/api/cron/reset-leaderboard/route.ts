import { NextRequest, NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/admin";
import { staffIdentity } from "@/lib/admin/access";
import { sameOrigin } from "@/lib/auth/http";
import { constantTimeSecretMatch } from "@/lib/security/request";

async function isAuthorizedCronOrAdmin(request: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization") ?? "";
  if (secret && constantTimeSecretMatch(auth, `Bearer ${secret}`)) {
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

export async function POST(request: NextRequest) {
  if (!(await isAuthorizedCronOrAdmin(request))) {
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
