import { contentAccess, staffIdentity } from "@/lib/admin/access";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
import { readPages } from "@/lib/learning/pagination";
import { resourceAction, resourceWorkspace } from "@/lib/admin/resources";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const identity = await contentAccess(request);
    if (!identity) return jsonError("forbidden", 403);
    const c = identity.client;
    if (new URL(request.url).searchParams.get("meta") === "1")
      return Response.json(
        { readonly: identity.readonly, role: identity.role },
        { headers: { "Cache-Control": "no-store" } },
      );
    const results = await Promise.all([
      readPages((from, to) =>
        c
          .from("categories")
          .select("*")
          .order("sort_order")
          .order("id")
          .range(from, to),
      ),
      readPages((from, to) =>
        c.from("article_rules").select("*").order("id").range(from, to),
      ),
      readPages((from, to) =>
        c
          .from("word_categories")
          .select("*")
          .order("category_id")
          .order("sort_order")
          .order("word_id")
          .range(from, to),
      ),
      readPages((from, to) =>
        c
          .from("word_article_rules")
          .select("*")
          .order("rule_id")
          .order("word_id")
          .range(from, to),
      ),
      readPages((from, to) =>
        c
          .from("words")
          .select("id,lemma,article,pos,status")
          .order("lemma")
          .order("id")
          .range(from, to),
      ),
    ]);
    if (results.some((r) => r.error)) throw Error("read");
    const [categories, rules, links, ruleLinks, words] = results;
    return Response.json(
      resourceWorkspace.parse({
        readonly: identity.readonly,
        role: identity.role,
        categories: categories.data,
        rules: rules.data,
        links: links.data,
        rule_links: ruleLinks.data,
        words: words.data,
      }),
      {
        headers: { "Cache-Control": "no-store", Vary: "Cookie, Authorization" },
      },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
export async function POST(request: Request) {
  if (
    (!request.headers.has("authorization") || request.headers.has("origin")) &&
    !sameOrigin(request)
  )
    return jsonError("origin", 403);
  try {
    const identity = await staffIdentity(request);
    if (!identity) return jsonError("forbidden", 403);
    if (!(await rateLimit(request, `resources:${identity.user.id}`, 30)))
      return jsonError("rateLimit", 429);
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 80000) return jsonError("invalid", 413);
    const input = resourceAction.safeParse(JSON.parse(raw));
    if (!input.success) return jsonError("invalid", 400);
    const d = input.data;
    const result = await identity.client.rpc("manage_content_resource", {
      p_kind: d.kind,
      p_id: d.id,
      p_revision: d.revision,
      p_action: d.action,
      p_data: d.data ?? {},
      p_reason: d.reason,
    });
    if (result.error)
      return jsonError(
        result.error.code === "42501" ? "forbidden" : "invalid",
        result.error.code === "42501" ? 403 : 400,
      );
    return Response.json(result.data, {
      status: ["conflict", "in_use"].includes(result.data?.status) ? 409 : 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
