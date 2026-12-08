import { NextResponse } from "next/server";
import { redeemMagicBotToken } from "@/lib/auth/bot-deep-link";
import { appOrigin } from "@/lib/auth/http";
import { PANEL_ENTERED_COOKIE } from "@/lib/auth/panel-gate";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawToken = url.searchParams.get("m") ?? "";
  const origin = appOrigin();

  if (!rawToken || rawToken.length < 16 || rawToken.length > 128) {
    return NextResponse.redirect(`${origin}/login?error=link_expired`);
  }

  const redeemed = await redeemMagicBotToken(rawToken);
  if (!redeemed.ok) {
    return NextResponse.redirect(
      `${origin}/login?error=${redeemed.reason === "blocked" ? "blocked" : "link_expired"}`,
    );
  }

  const destination = redeemed.onboardingCompleted
    ? redeemed.targetPath || "/"
    : "/onboarding";

  const response = NextResponse.redirect(`${origin}${destination}`);
  response.cookies.set(PANEL_ENTERED_COOKIE, "1", {
    path: "/",
    maxAge: 31536000,
    sameSite: "lax",
    httpOnly: false,
    secure: origin.startsWith("https:"),
  });
  if (redeemed.onboardingCompleted) {
    response.cookies.set("lummeo_onb_done", redeemed.userId, {
      path: "/",
      maxAge: 86400,
      sameSite: "lax",
      httpOnly: true,
      secure: origin.startsWith("https:"),
    });
  }
  return response;
}
