import { botUpdateSchema, codeDigest, constantEqual, deliveryCode, opaqueSchema } from "@/lib/auth/bot-code";
import { botConfig, limitedBody, noStore } from "@/lib/auth/bot-server";
import { createAdmin } from "@/lib/supabase/admin";
import { appOrigin } from "@/lib/auth/http";
export async function POST(request: Request) {
  try {
    const cfg = botConfig();
    if (!constantEqual(request.headers.get("x-telegram-bot-api-secret-token") ?? "", cfg.webhook)) return new Response(null, { status: 401 });
    const raw = await limitedBody(request, 16384);
    const parsed = botUpdateSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || !parsed.data.message) return Response.json({ ok: true }, { headers: noStore });
    const { update_id, message } = parsed.data;
    if (message.chat.id !== message.from.id) return Response.json({ ok: true });
    const text = (message.text ?? "").trim();
    const match = /^\/start(?:@[A-Za-z0-9_]+)? ([A-Za-z0-9_-]{43})$/.exec(text);
    const cmdMatch = /^\/(start|help|words|tests|profile)(?:@[A-Za-z0-9_]+)?$/.exec(text);
    if (!cmdMatch && (!match || !opaqueSchema.safeParse(match[1]).success)) return Response.json({ ok: true });
    const user = String(message.from.id), admin = createAdmin();
    const limited = await admin.rpc("consume_rate_limit", { p_key: `bot-login:${user}`, p_limit: 8, p_seconds: 60 });
    if (limited.error || limited.data !== true) return Response.json({ ok: true });
    if (!match) {
      const origin = appOrigin();
      const cmd = cmdMatch?.[1] ?? "start";
      const copy: Record<string, { text: string; keyboard: unknown[][] }> = {
        start: {
          text:
            "🇩🇪 Lummeo’ga xush kelibsiz!\n\n" +
            "Bu yerda nemis tili so‘zlarini mavzular bo‘yicha o‘rganishingiz, talaffuzni tinglashingiz, testlar yechib XP to‘plashingiz mumkin.\n\n" +
            "Pastdagi tugmalar orqali ilovani oching yoki saytga kiring:",
          keyboard: [
            [{ text: "🌐 Saytga kirish", url: `${origin}/login` }],
            [{ text: "🚀 Ilovani ochish (Mini App)", web_app: { url: origin } }],
            [
              { text: "📚 So‘zlar", web_app: { url: `${origin}/words` } },
              { text: "📝 Testlar", web_app: { url: `${origin}/tests` } },
            ],
          ],
        },
        help: {
          text:
            "ℹ️ Lummeo yordam\n\n" +
            "• /start — Asosiy menyu va Mini App\n" +
            "• /words — Mavzular bo‘yicha nemischa so‘zlar\n" +
            "• /tests — Bilimni tekshirish testlari\n" +
            "• /profile — Statistika, XP va daraja\n\n" +
            "Saytga kirish uchun saytdagi «Telegram bilan kirish» tugmasini bosing va botdagi havolani tasdiqlang.",
          keyboard: [[{ text: "🚀 Ilovani ochish", web_app: { url: origin } }]],
        },
        words: {
          text: "📚 Nemis tili so‘zlari va talaffuz mashqlarini ochish:",
          keyboard: [[{ text: "📚 So‘zlar bo‘limini ochish", web_app: { url: `${origin}/words` } }]],
        },
        tests: {
          text: "📝 Interaktiv testlar bilan bilimingizni sinab ko‘ring:",
          keyboard: [[{ text: "📝 Testlarni boshlash", web_app: { url: `${origin}/tests` } }]],
        },
        profile: {
          text: "👤 Profilingiz, kunlik maqsad va XP darajangiz:",
          keyboard: [[{ text: "👤 Profilni ochish", web_app: { url: `${origin}/profile` } }]],
        },
      };
      const reply = copy[cmd] ?? copy.start;
      const sent = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: message.chat.id,
          text: reply.text,
          protect_content: true,
          reply_markup: { inline_keyboard: reply.keyboard },
        }),
      });
      return sent.ok ? Response.json({ ok: true }, { headers: noStore }) : new Response(null, { status: 503 });
    }
    const id = match[1];
    const code = deliveryCode(cfg.pepper, id, user, update_id);
    const issued = await admin.rpc("issue_telegram_login_code", { p_id: id, p_telegram_id: user, p_name: message.from.first_name, p_update: update_id, p_hash: codeDigest(cfg.pepper, id, code) });
    if (issued.error) return new Response(null, { status: 503 });
    if (issued.data !== true) {
      const sent = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, { method: "POST", signal: AbortSignal.timeout(10000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: message.chat.id, text: "Yangi kod hozir berilmadi. Kirish oynasiga qayting va oxirgi kodingizni tekshiring. So‘rov eskirgan yoki urinishlar tugagan bo‘lsa, kirishni qaytadan boshlang.", protect_content: true }) });
      return sent.ok ? Response.json({ ok: true }, { headers: noStore }) : new Response(null, { status: 503 });
    }
    const sent = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, { method: "POST", signal: AbortSignal.timeout(10000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: message.chat.id, text: `✅ Tasdiqlandi! Saytga qayting — avtomatik tizimga kirasiz.\n\n(Agar avtomatik kirmasa, Lummeo kirish kodi: ${code})`, protect_content: true }) });
    if (!sent.ok) return new Response(null, { status: 503 });
    return Response.json({ ok: true }, { headers: noStore });
  } catch { return new Response(null, { status: 503 }); }
}
