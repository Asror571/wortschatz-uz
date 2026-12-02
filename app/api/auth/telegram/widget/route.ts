import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env/server";
import { rateLimit, sameOrigin, jsonError } from "@/lib/auth/http";
import { verifyTelegram } from "@/lib/auth/telegram";
import { establishTelegramSession } from "@/lib/auth/telegram-session";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  if (!(await rateLimit(request, "tg-widget", 20))) {
    return jsonError("rate_limit", 429);
  }
  const token = serverEnv.TELEGRAM_BOT_TOKEN;
  if (!token) return jsonError("unavailable", 503);

  try {
    const raw: unknown = await request.json();
    const record =
      raw && typeof raw === "object"
        ? Object.fromEntries(
            Object.entries(raw as Record<string, unknown>)
              .filter(([, v]) => v !== undefined && v !== null && v !== "")
              .map(([k, v]) => [k, String(v)]),
          )
        : {};
    const verified = verifyTelegram(record, token, new Date());
    const session = await establishTelegramSession(verified);
    return NextResponse.json(
      { ok: true, user: session },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "invalid";
    const status = message === "Account blocked" ? 403 : 400;
    return jsonError(message, status);
  }
}
