import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/learning/server";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit } from "@/lib/auth/http";
import { usernameSchema } from "@/lib/profile/metrics";

export async function GET(request: NextRequest) {
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `username-check:${user.id}`, 40))) {
      return jsonError("rateLimit", 429);
    }

    const raw = request.nextUrl.searchParams.get("username") ?? "";
    const parsed = usernameSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ valid: false, available: false });
    }

    const admin = createAdmin();
    const { data: taken } = await admin
      .from("users")
      .select("id")
      .ilike("username", parsed.data)
      .neq("id", user.id)
      .maybeSingle();

    return NextResponse.json(
      { valid: true, available: !taken, username: parsed.data },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
