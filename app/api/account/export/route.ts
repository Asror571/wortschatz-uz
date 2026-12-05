import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          exportedAt: new Date().toISOString(),
          account: "guest",
          note: "Mehmon ma’lumotlari brauzeringizning localStorage xotirasida saqlanadi.",
        },
        {
          headers: {
            "Content-Disposition": 'attachment; filename="lummeo-export.json"',
          },
        },
      );
    }

    const [profile, groups, progress, essays] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("word_groups").select("*").eq("user_id", user.id),
      supabase.from("lesson_progress").select("*").eq("user_id", user.id),
      supabase.from("essays").select("id, cefr_level, word_count, score, created_at").eq("user_id", user.id),
    ]);

    return NextResponse.json(
      {
        exportedAt: new Date().toISOString(),
        userId: user.id,
        email: user.email,
        profile: profile.data ?? null,
        wordGroups: groups.data ?? [],
        lessonProgress: progress.data ?? [],
        essays: essays.data ?? [],
      },
      {
        headers: {
          "Content-Disposition": 'attachment; filename="lummeo-export.json"',
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Ma’lumotlarni eksport qilishda xatolik yuz berdi." },
      { status: 500 },
    );
  }
}
