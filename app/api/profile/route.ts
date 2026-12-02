import { NextResponse } from "next/server";
import { currentUser } from "@/lib/learning/server";
import { createAdmin } from "@/lib/supabase/admin";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";
import { profilePatchSchema } from "@/lib/profile/metrics";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `profile-get:${user.id}`, 60))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    const { data: row, error } = await admin
      .from("users")
      .select(
        "id, display_name, username, avatar_url, level, settings, role, auth_provider, email, created_at, updated_at, deleted_at",
      )
      .eq("id", user.id)
      .maybeSingle();

    if (error || row?.deleted_at) {
      return jsonError("notFound", 404);
    }

    const { data: attempts } = await admin
      .from("test_attempts")
      .select("score, total_questions")
      .eq("user_id", user.id)
      .limit(100);

    const providers = (user.identities ?? []).map((i) =>
      i.provider === "custom:telegram" ? "telegram" : i.provider,
    );

    const settingsObj =
      row?.settings && typeof row.settings === "object"
        ? (row.settings as Record<string, unknown>)
        : {};

    return NextResponse.json(
      {
        profile: {
          id: row?.id || user.id,
          display_name:
            row?.display_name ||
            (typeof user.user_metadata?.name === "string"
              ? user.user_metadata.name
              : "") ||
            "",
          username: row?.username || null,
          avatar_url: row?.avatar_url || null,
          level: row?.level || "A1",
          daily_goal: Number(settingsObj.daily_goal ?? 20),
          role: row?.role || "learner",
          auth_provider: row?.auth_provider || "email",
          email: row?.email || user.email || null,
          providers,
          has_password:
            providers.includes("email") ||
            (!providers.includes("google") && !providers.includes("telegram")),
          created_at: row?.created_at || user.created_at || new Date().toISOString(),
          updated_at:
            row?.updated_at || row?.created_at || new Date().toISOString(),
          test_attempts: attempts ?? [],
        },
      },
      { headers: NO_STORE },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const body = await request.json().catch(() => null);
  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) return jsonError("validation", 400);

  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `profile-patch:${user.id}`, 20))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    const { data: existing } = await admin
      .from("users")
      .select("id, settings, updated_at, deleted_at")
      .eq("id", user.id)
      .maybeSingle();

    if (!existing || existing.deleted_at) {
      return jsonError("notFound", 404);
    }

    if (
      parsed.data.expected_updated_at &&
      existing.updated_at &&
      new Date(existing.updated_at).getTime() >
        new Date(parsed.data.expected_updated_at).getTime() + 1000
    ) {
      return NextResponse.json({ error: "conflict" }, { status: 409 });
    }

    if (parsed.data.username) {
      const { data: taken } = await admin
        .from("users")
        .select("id")
        .ilike("username", parsed.data.username)
        .neq("id", user.id)
        .maybeSingle();
      if (taken) {
        return NextResponse.json({ error: "usernameTaken" }, { status: 409 });
      }
    }

    const nowIso = new Date().toISOString();
    const updatePatch: Record<string, unknown> = {
      display_name: parsed.data.display_name,
      updated_at: nowIso,
    };
    if (parsed.data.username !== undefined) {
      updatePatch.username = parsed.data.username;
    }
    if (parsed.data.level !== undefined) {
      updatePatch.level = parsed.data.level;
    }
    if (parsed.data.daily_goal !== undefined) {
      const prevSettings =
        existing.settings && typeof existing.settings === "object"
          ? (existing.settings as Record<string, unknown>)
          : {};
      updatePatch.settings = {
        ...prevSettings,
        daily_goal: parsed.data.daily_goal,
      };
    }

    const { data: updated, error } = await admin
      .from("users")
      .update(updatePatch)
      .eq("id", user.id)
      .select("id, display_name, username, avatar_url, level, settings, updated_at")
      .single();

    if (error) return jsonError("saveError", 400);

    const updatedSettings =
      updated?.settings && typeof updated.settings === "object"
        ? (updated.settings as Record<string, unknown>)
        : {};

    return NextResponse.json(
      {
        profile: {
          ...updated,
          daily_goal: Number(updatedSettings.daily_goal ?? 20),
        },
      },
      { headers: NO_STORE },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
