import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { serverEnv } from "@/lib/env/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { createTelegramLinkToken } from "@/lib/auth/bot-deep-link";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const client = await createClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return jsonError("unauthorized", 401);

    if (!(await rateLimit(request, `tg-link:${user.id}`, 10))) {
      return jsonError("rateLimit", 429);
    }

    const botUsername = serverEnv.TELEGRAM_BOT_USERNAME;
    if (!botUsername) {
      return NextResponse.json(
        { error: "Telegram bot hali sozlanmagan." },
        { status: 503 },
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      targetPath?: string;
    };
    const link = await createTelegramLinkToken({
      userId: user.id,
      botUsername,
      targetPath: body.targetPath,
    });

    return NextResponse.json(
      {
        ok: true,
        url: link.url,
        botUsername,
        expiresAt: link.expiresAt,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
