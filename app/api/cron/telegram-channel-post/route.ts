import { NextRequest, NextResponse } from "next/server";
import { staffIdentity } from "@/lib/admin/access";
import { sameOrigin } from "@/lib/auth/http";
import {
  hasPostedWithinHours,
  postNextQueuedVideo,
} from "@/lib/telegram/channel-post";

async function authorizeCronOrAdmin(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (secret && authHeader === `Bearer ${secret}`) {
    return { mode: "cron" as const };
  }
  const identity = await staffIdentity(request).catch(() => null);
  if (
    identity &&
    (identity.role === "admin" || identity.role === "super_admin") &&
    sameOrigin(request)
  ) {
    return { mode: "admin" as const };
  }
  return null;
}

/**
 * Posts the next not-yet-posted video from the repo-committed queue to
 * @lummeoo, at most once a day. The admin panel's "Hozir joyla" button
 * calls this with force=true to bypass the once-a-day throttle.
 */
async function runChannelPost(force: boolean) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return { skippedReason: "missing_bot_token" as const };
  }
  if (!force && (await hasPostedWithinHours(20))) {
    return { skippedReason: "posted_today" as const };
  }
  const result = await postNextQueuedVideo(token);
  console.log("[telegram-channel-post]", JSON.stringify(result));
  return { result };
}

export async function GET(request: NextRequest) {
  const auth = await authorizeCronOrAdmin(request);
  if (!auth) {
    console.log(
      "[telegram-channel-post] unauthorized GET",
      request.headers.get("user-agent"),
    );
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  console.log("[telegram-channel-post] authorized GET", auth.mode);
  const summary = await runChannelPost(false);
  return NextResponse.json(summary, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeCronOrAdmin(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { force?: boolean };
  const summary = await runChannelPost(
    auth.mode === "admin" && Boolean(body.force),
  );
  return NextResponse.json(summary, {
    headers: { "Cache-Control": "no-store" },
  });
}
