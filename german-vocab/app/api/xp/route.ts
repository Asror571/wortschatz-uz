import { NextResponse } from "next/server";
import { currentUser } from "@/lib/learning/server";
import { getUserXpSummary } from "@/lib/xp/server";
import { jsonError, rateLimit } from "@/lib/auth/http";

export async function GET(request: Request) {
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `xp-get:${user.id}`, 60))) {
      return jsonError("rateLimit", 429);
    }
    const summary = await getUserXpSummary(user.id);
    return NextResponse.json(summary, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
