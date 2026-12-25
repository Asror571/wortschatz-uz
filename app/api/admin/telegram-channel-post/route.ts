import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { staffIdentity } from "@/lib/admin/access";
import { sameOrigin } from "@/lib/auth/http";
import { constantTimeSecretMatch } from "@/lib/security/request";
import {
  channelId,
  checkChannelPostAccess,
  getChannelPostQueueStatus,
  postVideoToChannel,
} from "@/lib/telegram/channel-post";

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

export async function GET(request: NextRequest) {
  if (!(await isAuthorizedCronOrAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "bot_unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  const [access, queue] = await Promise.all([
    checkChannelPostAccess(token),
    getChannelPostQueueStatus(),
  ]);
  return NextResponse.json(
    { channel: channelId(), ...access, queue },
    { headers: { "Cache-Control": "no-store" } },
  );
}

const postSchema = z.object({
  itemId: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/),
  videoUrl: z.string().url().startsWith("https://"),
  caption: z.string().trim().min(1).max(1024),
  buttonText: z.string().trim().min(1).max(64).optional(),
  buttonUrl: z.string().url().startsWith("https://").optional(),
});

export async function POST(request: NextRequest) {
  if (!(await isAuthorizedCronOrAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "bot_unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const result = await postVideoToChannel(token, parsed.data);
  const status = "error" in result ? 502 : 200;
  return NextResponse.json(result, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
