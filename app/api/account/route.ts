import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/learning/server";
import { createAdmin } from "@/lib/supabase/admin";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";

const AccountPatchSchema = z.object({
  email: z.string().trim().email().optional(),
  current_password: z.string().min(1).optional(),
  new_password: z
    .string()
    .min(8)
    .regex(/[A-Za-z]/)
    .regex(/[0-9]/)
    .optional(),
});

const DeleteAccountSchema = z.object({
  confirm_text: z.string().trim(),
});

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const parsed = AccountPatchSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return jsonError("validation", 400);

  try {
    const { client, user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `account-patch:${user.id}`, 10))) {
      return jsonError("rateLimit", 429);
    }

    const { email, current_password, new_password } = parsed.data;
    if (new_password) {
      const providers = (user.identities ?? []).map((i) => i.provider);
      const hasEmailIdentity = providers.includes("email");
      if (hasEmailIdentity && user.email && !current_password) {
        return jsonError("currentPasswordRequired", 400);
      }
      if (hasEmailIdentity && user.email && current_password) {
        const check = await client.auth.signInWithPassword({
          email: user.email,
          password: current_password,
        });
        if (check.error) return jsonError("invalidCurrentPassword", 400);
      }
      const { error } = await client.auth.updateUser({ password: new_password });
      if (error) return jsonError("passwordUpdateFailed", 400);
    }

    if (email && email !== user.email) {
      const { error } = await client.auth.updateUser({ email });
      if (error) return jsonError("emailUpdateFailed", 400);
      return NextResponse.json({ ok: true, emailVerificationSent: true });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const parsed = DeleteAccountSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return jsonError("validation", 400);

  const normalized = parsed.data.confirm_text
    .toUpperCase()
    .replace(/[‘’']/g, "'");
  if (normalized !== "O'CHIRISH" && normalized !== "DELETE") {
    return jsonError("confirmMismatch", 400);
  }

  try {
    const { client, user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `account-delete:${user.id}`, 5))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    await admin
      .from("users")
      .update({
        deleted_at: new Date().toISOString(),
        username: null,
        avatar_url: null,
        display_name: "Deleted User",
      })
      .eq("id", user.id);

    await client.auth.signOut().catch(() => undefined);
    return NextResponse.json({ ok: true, softDeleted: true });
  } catch {
    return jsonError("unavailable", 503);
  }
}
