import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env/server";
import { appOrigin, jsonError } from "@/lib/auth/http";
import { staffIdentity } from "@/lib/admin/access";
import { constantEqual } from "@/lib/auth/bot-code";

async function callTelegram(
  token: string,
  method: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json() as Promise<unknown>;
}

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
    const [menuButton, name, shortDescription, description, commands] =
      await Promise.all([
        callTelegram(token, "setChatMenuButton", {
          menu_button: {
            type: "web_app",
            text: "Lummeo",
            web_app: { url: origin },
          },
        }),
        callTelegram(token, "setMyName", { name: "Lummeo — Nemis tili" }),
        callTelegram(token, "setMyShortDescription", {
          short_description:
            "Lummeo — nemis tili so‘zlari, talaffuz, interaktiv testlar va kunlik XP mashqlari.",
        }),
        callTelegram(token, "setMyDescription", {
          description:
            "🇩🇪 Lummeo bilan nemis tilini tez va oson o‘rganing!\n\n" +
            "✨ Imkoniyatlar:\n" +
            "• Mavzular bo‘yicha so‘zlar va talaffuz\n" +
            "• Interaktiv testlar va kunlik maqsadlar\n" +
            "• XP, darajalar va streak tizimi\n" +
            "• Saytga 1 bosishda xavfsiz kirish\n\n" +
            "Boshlash uchun /start bosing yoki pastdagi Lummeo tugmasini oching.",
        }),
        callTelegram(token, "setMyCommands", {
          commands: [
            { command: "start", description: "Asosiy menyu va Mini App" },
            { command: "word", description: "Kun so‘zi (namuna va tarjima)" },
            { command: "quiz", description: "Tezkor 10 soniyalik savol" },
            { command: "words", description: "Nemis tili so‘zlari lug‘ati" },
            { command: "tests", description: "Interaktiv testlar" },
            { command: "profile", description: "Profil, XP va statistika" },
            { command: "help", description: "Yordam va qo‘llanma" },
          ],
        }),
      ]);

    const webhook = secret
      ? await callTelegram(token, "setWebhook", {
          url: `${origin}/auth/telegram/webhook`,
          secret_token: secret,
        })
      : null;

    return NextResponse.json({
      ok: true,
      appUrl: origin,
      menuButton,
      name,
      shortDescription,
      description,
      commands,
      webhook,
    });
  } catch {
    return jsonError("telegram_api_error", 502);
  }
}
