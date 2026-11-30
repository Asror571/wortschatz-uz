import { z } from "zod";
import { createAdmin } from "@/lib/supabase/admin";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";
import { metricNames } from "@/lib/observability/privacy";
const schema = z
  .object({
    event: z.enum(metricNames),
    platform: z.enum(["web", "native"]),
    locale: z.enum(["uz", "ru", "en"]),
    consent: z.literal(true),
  })
  .strict();
export async function POST(request: Request) {
  if (request.headers.has("origin") && !sameOrigin(request))
    return jsonError("origin", 403);
  try {
    const text = await request.text();
    if (Buffer.byteLength(text) > 256) return jsonError("invalid", 413);
    const data = schema.safeParse(JSON.parse(text));
    if (!data.success) return jsonError("invalid", 400);
    if (
      data.data.platform === "web" &&
      !request.headers
        .get("cookie")
        ?.split("; ")
        .includes("wortschatz_diagnostics=on")
    )
      return jsonError("consent", 403);
    if (!(await rateLimit(request, "metrics", 30, 5000)))
      return jsonError("rateLimit", 429);
    const result = await createAdmin().rpc("record_metric", {
      p_event: data.data.event,
      p_platform: data.data.platform,
      p_locale: data.data.locale,
    });
    if (result.error) return jsonError("unavailable", 503);
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
