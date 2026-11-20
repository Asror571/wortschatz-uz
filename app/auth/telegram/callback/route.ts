import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyTelegram } from "@/lib/auth/telegram";
import { appOrigin, rateLimit } from "@/lib/auth/http";
import { serverEnv } from "@/lib/env/server";
import { createAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const jar = await cookies();
  try {
    if (
      !serverEnv.TELEGRAM_BOT_TOKEN ||
      !(await rateLimit(request, "telegram-callback"))
    )
      throw new Error("unavailable");
    const params = new URL(request.url).searchParams;
    const nonce = params.get("state") ?? "",
      saved = jar.get("telegram-state")?.value ?? "";
    if (
      !saved ||
      nonce.length !== saved.length ||
      !timingSafeEqual(Buffer.from(nonce), Buffer.from(saved))
    )
      throw new Error("state");
    params.delete("state");
    if ([...params.keys()].length !== new Set(params.keys()).size)
      throw new Error("duplicate parameters");
    const data = verifyTelegram(
      Object.fromEntries(params),
      serverEnv.TELEGRAM_BOT_TOKEN,
      new Date(),
    );
    const admin = createAdmin();
    const { data: allowed, error: nonceError } = await admin.rpc(
      "consume_rate_limit",
      {
        p_key: `telegram-nonce:${createHash("sha256").update(nonce).digest("hex")}`,
        p_limit: 1,
        p_seconds: 600,
      },
    );
    if (nonceError || allowed !== true) throw new Error("replay");
    const { data: profile, error: lookupError } = await admin
      .from("users")
      .select("id")
      .eq("telegram_id", data.id)
      .maybeSingle();
    if (lookupError) throw lookupError;
    let userId = typeof profile?.id === "string" ? profile.id : null;
    const email = `telegram.${data.id}@auth.local.invalid`;
    if (!userId) {
      const created = await admin.auth.admin.createUser({
        email,
        email_confirm: true,
        app_metadata: { provider: "telegram", telegram_id: data.id },
        user_metadata: {
          name: [data.first_name, data.last_name].filter(Boolean).join(" "),
        },
      });
      if (created.error || !created.data.user) throw new Error("create");
      userId = created.data.user.id;
      const updated = await admin
        .from("users")
        .update({ telegram_id: data.id, auth_provider: "telegram" })
        .eq("id", userId);
      if (updated.error) {
        await admin.auth.admin.deleteUser(userId);
        throw updated.error;
      }
    }
    const existing = await admin.auth.admin.getUserById(userId);
    if (
      existing.error ||
      existing.data.user?.app_metadata.telegram_id !== data.id
    )
      throw new Error("identity");
    const link = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
    });
    if (link.error || link.data.user.id !== userId) throw new Error("link");
    const client = await createClient();
    const session = await client.auth.verifyOtp({
      token_hash: link.data.properties.hashed_token,
      type: "magiclink",
    });
    if (session.error) throw session.error;
    jar.set("telegram-state", "", { maxAge: 0, path: "/auth/telegram" });
    return NextResponse.redirect(`${appOrigin()}/auth/complete`);
  } catch {
    jar.set("telegram-state", "", { maxAge: 0, path: "/auth/telegram" });
    return NextResponse.redirect(`${appOrigin()}/login?error=auth`);
  }
}
