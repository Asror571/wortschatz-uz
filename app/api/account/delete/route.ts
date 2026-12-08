import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

/**
 * Hard-delete account endpoint: removes user rows across app tables and deletes auth.users record.
 */
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: true, deleted: "guest" });
    }
    if (!(await rateLimit(request, `account-hard-delete:${user.id}`, 5))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    await admin.auth.admin.deleteUser(user.id);
    await supabase.auth.signOut();

    return NextResponse.json(
      { ok: true, deleted: "account" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Hisobni o‘chirishda xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
