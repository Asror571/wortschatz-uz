import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { digest } from "@/lib/auth/bot-code";
import { botCookie, browserTransaction, noStore } from "@/lib/auth/bot-server";
import { appOrigin } from "@/lib/auth/http";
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

    let liveProfile: {
      first_name?: string;
      last_name?: string;
      username?: string;
    } | null = null;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (botToken) {
      try {
        const chatRes = await fetch(
          `https://api.telegram.org/bot${botToken}/getChat?chat_id=${encodeURIComponent(String(claimed.telegram_id))}`,
          { signal: AbortSignal.timeout(2500) },
        );
        if (chatRes.ok) {
          const chatJson = (await chatRes.json()) as {
            ok?: boolean;
            result?: {
              first_name?: string;
              last_name?: string;
              username?: string;
            };
          };
          if (chatJson.ok && chatJson.result) {
            liveProfile = chatJson.result;
          }
        }
      } catch {
        // Non-blocking fallback to stored display_name
      }
    }

    const session = await establishTelegramSession({
      id: claimed.telegram_id,
      first_name:
        liveProfile?.first_name || principal?.display_name || "Telegram",
      last_name: liveProfile?.last_name,
      username: liveProfile?.username,
      source: "telegram_bot",
      chatId: Number(claimed.telegram_id),
    });

    (await cookies()).set(botCookie, "", {
      httpOnly: true,
      secure: appOrigin().startsWith("https:"),
      sameSite: "lax",
      path: "/auth/telegram",
      maxAge: 0,
    });

    return NextResponse.json(
      {
        authenticated: true,
        onboardingCompleted: session.onboardingCompleted,
        redirectTo: session.onboardingCompleted
          ? "/auth/complete"
          : "/auth/complete?next=/onboarding",
      },
      { headers: noStore },
    );
  } catch {
    return NextResponse.json(
      { authenticated: false, error: "poll_failed" },
      { status: 500, headers: noStore },
    );
  }
}
