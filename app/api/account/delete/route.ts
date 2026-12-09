import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { PANEL_ENTERED_COOKIE } from "@/lib/auth/panel-gate";
import { ONBOARDING_DONE_COOKIE } from "@/lib/auth/route-guard";
import { ADMIN_COOKIE_NAME } from "@/lib/admin/constants";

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

    const clearGateCookies = (res: NextResponse) => {
      res.cookies.delete(PANEL_ENTERED_COOKIE);
      res.cookies.delete(ONBOARDING_DONE_COOKIE);
      res.cookies.delete(ADMIN_COOKIE_NAME);
      return res;
    };

    if (!user) {
      return clearGateCookies(NextResponse.json({ ok: true, deleted: "guest" }));
    }
    if (!(await rateLimit(request, `account-hard-delete:${user.id}`, 5))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    let { error: deleteErr } = await admin.auth.admin.deleteUser(user.id);
    if (deleteErr) {
      // Clear blocking FK rows if older migrations lacked ON DELETE CASCADE/SET NULL
      await admin
        .from("telegram_login_transactions")
        .update({ enroll_user_id: null })
        .eq("enroll_user_id", user.id);
      await admin
        .from("content_import_batches")
        .update({ created_by: null })
        .eq("created_by", user.id);
      await admin.from("users").delete().eq("id", user.id);
      await admin.from("profiles").delete().eq("id", user.id);
      const retry = await admin.auth.admin.deleteUser(user.id);
      deleteErr = retry.error;
    }

    if (deleteErr) {
      return NextResponse.json(
        { error: "Hisobni butunlay o‘chirishda xatolik yuz berdi. Qaytadan urinib ko‘ring." },
        { status: 500 },
      );
    }

    await supabase.auth.signOut();

    return clearGateCookies(
      NextResponse.json(
        { ok: true, deleted: "account" },
        { headers: { "Cache-Control": "no-store" } },
      ),
    );
  } catch {
    return NextResponse.json(
      { error: "Hisobni o‘chirishda xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
