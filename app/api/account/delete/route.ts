import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";

/**
 * Hard-delete account endpoint: removes user rows across app tables and deletes auth.users record.
 */
export async function DELETE() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: true, deleted: "guest" });
    }

    const admin = createAdmin();
    await admin.auth.admin.deleteUser(user.id);
    await supabase.auth.signOut();

    return NextResponse.json({ ok: true, deleted: "account" });
  } catch {
    return NextResponse.json(
      { error: "Hisobni o‘chirishda xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
