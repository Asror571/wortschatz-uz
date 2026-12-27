import { NextRequest, NextResponse } from "next/server";
import { staffIdentity } from "@/lib/admin/access";
import { sameOrigin } from "@/lib/auth/http";
import { isAuthorizedCronCall } from "@/lib/cron/trigger-token";
import { runTelegramReengagementBatch } from "@/lib/telegram/reengagement";

async function authorizeCronOrAdmin(request: Request) {
  if (await isAuthorizedCronCall(request)) {
    return { mode: "cron" as const };
  }
  const identity = await staffIdentity(request).catch(() => null);
  if (
    identity &&
    (identity.role === "admin" || identity.role === "super_admin")
  ) {
    if (request.method === "POST" && !sameOrigin(request)) {
      return null;
    }
    return { mode: "admin" as const };
  }
  if (!process.env.CRON_SECRET && process.env.NODE_ENV !== "production") {
    return { mode: "cron" as const };
  }
  return null;
}

export async function GET(request: NextRequest) {
  const auth = await authorizeCronOrAdmin(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const summary = await runTelegramReengagementBatch();
  return NextResponse.json(summary, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeCronOrAdmin(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    ignoreQuietHours?: boolean;
  };
  const summary = await runTelegramReengagementBatch({
    ignoreQuietHours: auth.mode === "admin" && Boolean(body.ignoreQuietHours),
  });
  return NextResponse.json(summary, {
    headers: { "Cache-Control": "no-store" },
  });
}
