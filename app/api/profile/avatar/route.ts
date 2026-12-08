import { NextResponse } from "next/server";
import { currentUser } from "@/lib/learning/server";
import { createAdmin } from "@/lib/supabase/admin";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";
import { detectImageMagicMime } from "@/lib/security/request";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `avatar-upload:${user.id}`, 10))) {
      return jsonError("rateLimit", 429);
    }

    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return jsonError("validation", 400);

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) return jsonError("invalidType", 400);
    if (file.size <= 0 || file.size > MAX_BYTES) {
      return jsonError("fileTooLarge", 400);
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detectedMime = detectImageMagicMime(bytes);
    if (!detectedMime || detectedMime !== file.type) {
      return jsonError("invalidType", 400);
    }
    const verifiedExt = ALLOWED_TYPES[detectedMime];

    const admin = createAdmin();
    const { data: existing } = await admin
      .from("users")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    const path = `${user.id}/avatar-${Date.now()}.${verifiedExt}`;
    const upload = await admin.storage
      .from("avatars")
      .upload(path, bytes, { contentType: detectedMime, upsert: true });

    if (upload.error) return jsonError("uploadFailed", 500);

    const { data: pub } = admin.storage.from("avatars").getPublicUrl(path);
    const avatarUrl = pub.publicUrl;

    await admin
      .from("users")
      .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    // Clean up previous avatar stored in our bucket
    const prev = existing?.avatar_url;
    if (typeof prev === "string" && prev.includes("/storage/v1/object/public/avatars/")) {
      const prevPath = prev.split("/storage/v1/object/public/avatars/")[1];
      if (prevPath && prevPath.startsWith(`${user.id}/`)) {
        await admin.storage.from("avatars").remove([prevPath]).catch(() => undefined);
      }
    }

    return NextResponse.json({ avatar_url: avatarUrl });
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);

    const admin = createAdmin();
    const { data: existing } = await admin
      .from("users")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    const prev = existing?.avatar_url;
    if (typeof prev === "string" && prev.includes("/storage/v1/object/public/avatars/")) {
      const prevPath = prev.split("/storage/v1/object/public/avatars/")[1];
      if (prevPath && prevPath.startsWith(`${user.id}/`)) {
        await admin.storage.from("avatars").remove([prevPath]).catch(() => undefined);
      }
    }

    await admin
      .from("users")
      .update({ avatar_url: null, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    return NextResponse.json({ avatar_url: null });
  } catch {
    return jsonError("unavailable", 503);
  }
}
