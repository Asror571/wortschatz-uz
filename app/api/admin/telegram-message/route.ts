import { NextResponse } from "next/server";
import { z } from "zod";
import { staffIdentity } from "@/lib/admin/access";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const payloadSchema = z.object({
  userId: z.string().uuid(),
  text: z.string().trim().min(2).max(1000),
});

function isAdminRole(role: string | null | undefined) {
  return role === "admin" || role === "super_admin";
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const identity = await staffIdentity(request);
  if (!identity || !isAdminRole(identity.role)) {
    return jsonError("forbidden", 403);
  }
  if (!(await rateLimit(request, `admin-tg-dm:${identity.user.id}`, 30))) {
    return jsonError("rateLimit", 429);
  }

  const parsed = payloadSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Xabar matni 2 dan 1000 belgigacha bo‘lishi kerak." },
      { status: 400 },
    );
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "Serverda TELEGRAM_BOT_TOKEN sozlanmagan." },
      { status: 503 },
    );
  }

  try {
    const admin = createAdmin();
    const { data: targetUser } = await admin
      .from("users")
      .select("id, telegram_id, telegram_chat_id, bot_blocked, display_name")
      .eq("id", parsed.data.userId)
      .maybeSingle();

    const chatId = targetUser?.telegram_chat_id ?? targetUser?.telegram_id;
    if (!chatId) {
      return NextResponse.json(
        { error: "Ushbu foydalanuvchida Telegram chat ID topilmadi." },
        { status: 400 },
      );
    }

    const tgRes = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: parsed.data.text,
        }),
      },
    );

    if (!tgRes.ok) {
      if (tgRes.status === 403) {
        await admin
          .from("users")
          .update({ bot_blocked: true })
          .eq("id", parsed.data.userId);
      }
      await admin
        .from("notification_log")
        .insert({
          user_id: parsed.data.userId,
          type: "admin_dm",
          variant: 0,
          status: tgRes.status === 403 ? "blocked" : "failed",
          error_code: `tg_http_${tgRes.status}`,
        })
        .then(() => null, () => null);

      return NextResponse.json(
        {
          error:
            tgRes.status === 403
              ? "Foydalanuvchi botni bloklagan (403) — bloklangan sifatida belgilandi."
              : "Telegramga yuborib bo‘lmadi.",
        },
        { status: 502 },
      );
    }

    await admin
      .from("notification_log")
      .insert({
        user_id: parsed.data.userId,
        type: "admin_dm",
        variant: 0,
        status: "delivered",
      })
      .then(() => null, () => null);

    await admin.from("audit_log").insert({
      actor_id: UUID_REGEX.test(identity.user.id) ? identity.user.id : null,
      table_name: "users",
      row_id: parsed.data.userId,
      operation: "TELEGRAM_DM",
      new_data: {
        telegram_id: chatId,
        preview: parsed.data.text.slice(0, 120),
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Xabar yuborishda kutilmagan xatolik yuz berdi." },
      { status: 503 },
    );
  }
}
