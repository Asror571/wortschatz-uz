import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env/server";
import { rateLimit, sameOrigin, jsonError } from "@/lib/auth/http";
import { verifyTelegramWebAppInitData } from "@/lib/auth/telegram";
import { establishTelegramSession } from "@/lib/auth/telegram-session";

const bodySchema = z.object({
  initData: z.string().min(10).max(8192),
});

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  if (!(await rateLimit(request, "tg-webapp", 30))) {
    return jsonError("rate_limit", 429);
  }
  const token = serverEnv.TELEGRAM_BOT_TOKEN;
  if (!token) return jsonError("unavailable", 503);

  try {
    const parsed = bodySchema.parse(await request.json());
    const verified = verifyTelegramWebAppInitData(
      parsed.initData,
      token,
      new Date(),
    );
    const session = await establishTelegramSession(verified);
    return NextResponse.json(
      { ok: true, user: session },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "invalid";
    const status = message === "Account blocked" ? 403 : 401;
    return jsonError(message, status);
  }
}
