import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { appOrigin, jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { serverEnv } from "@/lib/env/server";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  if (!serverEnv.TELEGRAM_BOT_TOKEN || !serverEnv.TELEGRAM_BOT_USERNAME)
    return jsonError("unavailable", 503);
  try {
    if (!(await rateLimit(request, "telegram-start")))
      return jsonError("rateLimit", 429);
    const nonce = randomBytes(32).toString("hex");
    (await cookies()).set("telegram-state", nonce, {
      httpOnly: true,
      secure: appOrigin().startsWith("https:"),
      sameSite: "lax",
      maxAge: 300,
      path: "/auth/telegram",
    });
    return NextResponse.json(
      {
        bot: serverEnv.TELEGRAM_BOT_USERNAME,
        callback: `${appOrigin()}/auth/telegram/callback?state=${nonce}`,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
