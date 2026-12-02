import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { digest } from "@/lib/auth/bot-code";
import { botCookie, browserTransaction, noStore } from "@/lib/auth/bot-server";
import { createAdmin } from "@/lib/supabase/admin";
import { establishTelegramSession } from "@/lib/auth/telegram-session";

export async function GET() {
  try {
    const transaction = await browserTransaction();
    if (!transaction) {
      return NextResponse.json(
        { authenticated: false, expired: true },
        { status: 400, headers: noStore },
      );
    }

    const admin = createAdmin();
    const { data: tx } = await admin
      .from("telegram_login_transactions")
      .select("id, telegram_id, expires_at, approved_at, redeemed_at, enroll_user_id")
      .eq("id", transaction.id)
      .eq("browser_hash", digest(transaction.browser))
      .maybeSingle();

    if (!tx || new Date(tx.expires_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { authenticated: false, expired: true },
        { status: 400, headers: noStore },
      );
    }

    if (tx.approved_at || tx.redeemed_at) {
      return NextResponse.json(
        { authenticated: false, expired: true },
        { status: 409, headers: noStore },
      );
    }

    if (!tx.telegram_id || tx.enroll_user_id) {
      return NextResponse.json(
        { authenticated: false, pending: true },
        { headers: noStore },
      );
    }

    // Atomically claim the transaction so concurrent polls cannot redeem twice
    const nowIso = new Date().toISOString();
    const { data: claimed } = await admin
      .from("telegram_login_transactions")
      .update({ approved_at: nowIso, redeemed_at: nowIso })
      .eq("id", tx.id)
      .is("approved_at", null)
      .select("telegram_id")
      .maybeSingle();

    if (!claimed?.telegram_id) {
      return NextResponse.json(
        { authenticated: false, pending: true },
        { headers: noStore },
      );
    }

    const { data: principal } = await admin
      .from("telegram_login_principals")
      .select("display_name")
      .eq("telegram_id", claimed.telegram_id)
      .maybeSingle();

    await establishTelegramSession({
      id: claimed.telegram_id,
      first_name: principal?.display_name || "Telegram",
    });

    (await cookies()).set(botCookie, "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/auth/telegram",
      maxAge: 0,
    });

    return NextResponse.json(
      { authenticated: true, redirectTo: "/auth/complete" },
      { headers: noStore },
    );
  } catch {
    return NextResponse.json(
      { authenticated: false, error: "poll_failed" },
      { status: 500, headers: noStore },
    );
  }
}
