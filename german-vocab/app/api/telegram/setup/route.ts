import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env/server";
import { appOrigin, jsonError } from "@/lib/auth/http";
import { staffIdentity } from "@/lib/admin/access";
import { constantEqual } from "@/lib/auth/bot-code";

export async function POST(request: Request) {
  const secret = serverEnv.TELEGRAM_WEBHOOK_SECRET;
  const headerSecret = request.headers.get("x-telegram-setup-secret") ?? "";
  const hasSecret = !!secret && constantEqual(headerSecret, secret);

  if (!hasSecret) {
    const identity = await staffIdentity(request);
    if (
      !identity ||
      (identity.role !== "admin" && identity.role !== "super_admin")
    ) {
      return jsonError("forbidden", 403);
    }
  }

  const token = serverEnv.TELEGRAM_BOT_TOKEN;
  if (!token) return jsonError("missing_bot_token", 503);

  const origin = appOrigin();

  try {
    const menuRes = await fetch(
      `https://api.telegram.org/bot${token}/setChatMenuButton`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menu_button: {
            type: "web_app",
            text: "Wortschatz UZ",
            web_app: { url: origin },
          },
        }),
      },
    );
    const menuJson: unknown = await menuRes.json();

    let webhookJson: unknown = null;
    if (secret) {
      const hookRes = await fetch(
        `https://api.telegram.org/bot${token}/setWebhook`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: `${origin}/auth/telegram/webhook`,
            secret_token: secret,
          }),
        },
      );
      webhookJson = await hookRes.json();
    }

    return NextResponse.json({
      ok: true,
      appUrl: origin,
      menuButton: menuJson,
      webhook: webhookJson,
    });
  } catch {
    return jsonError("telegram_api_error", 502);
  }
}
