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
    const match = /^\/start(?:@[A-Za-z0-9_]+)? ([A-Za-z0-9_-]{43})$/.exec(message.text ?? "");
    const plainStart = /^\/start(?:@[A-Za-z0-9_]+)?$/.test(message.text ?? "");
    if (!plainStart && (!match || !opaqueSchema.safeParse(match[1]).success)) return Response.json({ ok: true });
    const user = String(message.from.id), admin = createAdmin();
    const limited = await admin.rpc("consume_rate_limit", { p_key: `bot-login:${user}`, p_limit: 8, p_seconds: 60 });
    if (limited.error || limited.data !== true) return Response.json({ ok: true });
    if (!match) {
      const sent = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, { method: "POST", signal: AbortSignal.timeout(10000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: message.chat.id, text: "Wortschatz’ga xush kelibsiz!\n\nKirish kodini olish uchun saytda «Telegram orqali kirish»ni tanlang, so‘ng o‘sha oynadagi «Telegram botini ochish» tugmasini bosing. Kod faqat kirishni boshlagan oynangizda ishlaydi. Telefon raqami yoki parol kerak emas.", protect_content: true, reply_markup: { inline_keyboard: [[{ text: "Kirish oynasini ochish", url: `${appOrigin()}/login` }]] } }) });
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
    const sent = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, { method: "POST", signal: AbortSignal.timeout(10000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: message.chat.id, text: `Wortschatz kirish kodi: ${code}\n\nKod 2 daqiqa amal qiladi va faqat kirishni boshlagan oynada ishlaydi. Uni hech kimga bermang. Yangi kod uchun saytga qaytib, botni qayta oching.`, protect_content: true }) });
    if (!sent.ok) return new Response(null, { status: 503 });
    return Response.json({ ok: true }, { headers: noStore });
  } catch { return new Response(null, { status: 503 }); }
}
