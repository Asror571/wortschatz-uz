import { NextResponse } from "next/server";
import { z } from "zod";
import { staffIdentity } from "@/lib/admin/access";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, sameOrigin } from "@/lib/auth/http";
import { tashkentDay } from "@/lib/srs";

const patchSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["learner", "editor", "reviewer", "admin", "super_admin"]).optional(),
  is_blocked: z.boolean().optional(),
});

function isAdminRole(role: string | null | undefined) {
  return role === "admin" || role === "super_admin";
}

export async function GET(request: Request) {
  const identity = await staffIdentity(request);
  if (!identity || !isAdminRole(identity.role)) {
    return jsonError("forbidden", 403);
  }

  try {
    const admin = createAdmin();
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const provider = url.searchParams.get("provider") ?? "all";
    const roleFilter = url.searchParams.get("role") ?? "all";

    const today = tashkentDay(new Date());
    const [usersRes, activeRes, wordsRes, auditRes] = await Promise.all([
      admin
        .from("users")
        .select(
          "id,display_name,email,username,telegram_id,auth_provider,role,avatar_url,is_blocked,created_at",
        )
        .order("created_at", { ascending: false })
        .limit(200),
      admin
        .from("daily_stats")
        .select("user_id", { count: "exact", head: true })
        .eq("date", today),
      admin
        .from("words")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      admin
        .from("audit_log")
        .select("id,actor_id,table_name,row_id,operation,created_at")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    const allUsers = usersRes.data ?? [];
    const filteredUsers = allUsers.filter((u) => {
      if (provider !== "all" && u.auth_provider !== provider) return false;
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      const hay = `${u.display_name ?? ""} ${u.email ?? ""} ${u.username ?? ""} ${u.telegram_id ?? ""}`.toLowerCase();
      return hay.includes(q);
    });

    const kpis = {
      totalUsers: allUsers.length,
      activeToday: activeRes.count ?? 0,
      telegramUsers: allUsers.filter((u) => u.auth_provider === "telegram")
        .length,
      googleUsers: allUsers.filter((u) => u.auth_provider === "google").length,
      blockedUsers: allUsers.filter((u) => u.is_blocked).length,
      publishedWords: wordsRes.count ?? 0,
    };

    return NextResponse.json(
      {
        kpis,
        users: filteredUsers,
        auditLogs: auditRes.data ?? [],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const identity = await staffIdentity(request);
  if (!identity || !isAdminRole(identity.role)) {
    return jsonError("forbidden", 403);
  }

  try {
    const body = patchSchema.parse(await request.json());
    if (body.userId === identity.user.id && body.is_blocked === true) {
      return jsonError("cannot_block_self", 400);
    }

    const updates: Record<string, unknown> = {};
    if (body.role !== undefined) updates.role = body.role;
    if (body.is_blocked !== undefined) updates.is_blocked = body.is_blocked;

    const admin = createAdmin();
    const { data, error } = await admin
      .from("users")
      .update(updates)
      .eq("id", body.userId)
      .select(
        "id,display_name,email,username,telegram_id,auth_provider,role,avatar_url,is_blocked,created_at",
      )
      .single();

    if (error || !data) return jsonError("update_failed", 400);

    await admin.from("audit_log").insert({
      actor_id: identity.user.id,
      table_name: "users",
      row_id: body.userId,
      operation: "UPDATE",
      new_data: updates,
    });

    return NextResponse.json({ ok: true, user: data });
  } catch {
    return jsonError("invalid_request", 400);
  }
}
