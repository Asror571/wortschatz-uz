import { NextRequest, NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/admin";
import { constantTimeSecretMatch } from "@/lib/security/request";
import { runTelegramReengagementBatch } from "@/lib/telegram/reengagement";
import {
  hasPostedWithinHours,
  postNextQueuedVideo,
} from "@/lib/telegram/channel-post";

function isAuthorizedCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") ?? "";
  return Boolean(
    secret && constantTimeSecretMatch(authHeader, `Bearer ${secret}`),
  );
}

async function runCleanupMedia() {
  const admin = createAdmin();
  const cutoff = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data: essayRpcCount } = await admin.rpc("cleanup_expired_ai_media");
  await admin.from("speaking_submissions").delete().lt("created_at", cutoff);
  return { ok: true, cutoff, deletedEssays: essayRpcCount ?? 0 };
}

async function runResetLeaderboard() {
  const admin = createAdmin();
  const { data } = await admin.rpc("reset_weekly_leaderboard");
  return { ok: true, resetCount: data ?? 0 };
}

async function runTelegramChannelPost() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return { skippedReason: "missing_bot_token" as const };
  }
  if (await hasPostedWithinHours(20)) {
    return { skippedReason: "posted_today" as const };
  }
  const result = await postNextQueuedVideo(token);
  return { result };
}

/**
 * Vercel's Hobby plan only registers a handful of legacy vercel.json
 * `crons` entries per project; with 4 separate daily/weekly jobs the
 * newest one was silently never invoked. This single dispatcher is the
 * project's only vercel.json cron entry (runs every 5 minutes) and fans
 * out to each job at its original schedule, so the total registered
 * cron count can never exceed the plan's limit again.
 */
const JOBS: Array<{
  name: string;
  due: (now: Date) => boolean;
  run: () => Promise<unknown>;
}> = [
  {
    name: "cleanup-media",
    due: (now) => now.getUTCHours() === 3 && now.getUTCMinutes() < 5,
    run: runCleanupMedia,
  },
  {
    name: "reset-leaderboard",
    due: (now) =>
      now.getUTCDay() === 1 &&
      now.getUTCHours() === 0 &&
      now.getUTCMinutes() >= 5 &&
      now.getUTCMinutes() < 10,
    run: runResetLeaderboard,
  },
  {
    name: "telegram-reengagement",
    due: (now) => now.getUTCHours() === 5 && now.getUTCMinutes() < 5,
    run: runTelegramReengagementBatch,
  },
  {
    name: "telegram-channel-post",
    due: (now) =>
      now.getUTCHours() === 6 &&
      now.getUTCMinutes() >= 30 &&
      now.getUTCMinutes() < 35,
    run: runTelegramChannelPost,
  },
];

export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    console.log(
      "[cron-dispatch] unauthorized GET",
      request.headers.get("user-agent"),
    );
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const due = JOBS.filter((job) => job.due(now));
  console.log(
    "[cron-dispatch] tick",
    JSON.stringify({ iso: now.toISOString(), due: due.map((j) => j.name) }),
  );

  const ran: Record<string, unknown> = {};
  for (const job of due) {
    try {
      ran[job.name] = await job.run();
    } catch (error) {
      console.log(
        `[cron-dispatch] ${job.name} failed`,
        error instanceof Error ? error.message : String(error),
      );
      ran[job.name] = { ok: false, error: "job_failed" };
    }
  }

  return NextResponse.json(
    { ok: true, ran },
    { headers: { "Cache-Control": "no-store" } },
  );
}
