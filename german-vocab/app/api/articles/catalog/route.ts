import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { loadArticles } from "@/lib/articles/server";
import { jsonError } from "@/lib/auth/http";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const client = await createClient();
    const hasSession = (await cookies())
      .getAll()
      .some((c) => c.name.startsWith("sb-"));
    const auth = hasSession ? await client.auth.getUser() : null;
    return Response.json(
      await loadArticles(client, auth?.data.user?.id ?? null),
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
