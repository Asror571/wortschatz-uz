import { z } from "zod";
import { articleEventSchema } from "./schema";
export const ARTICLE_GUEST_KEY = "nemischa.guest.articles.v1";
export const articleHistorySchema = z.object({
  version: z.literal(1),
  events: z.array(articleEventSchema).max(2000),
});
export function readArticleHistory(value: string | null) {
  try {
    return articleHistorySchema.parse(JSON.parse(value ?? "null")).events;
  } catch {
    return [];
  }
}
export function notifyArticleHistory() {
  window.dispatchEvent(new Event("nemischa:article-history"));
}
export async function mergeArticleHistory(): Promise<boolean> {
  let remaining = readArticleHistory(localStorage.getItem(ARTICLE_GUEST_KEY));
  while (remaining.length) {
    const response = await fetch("/api/articles/merge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ events: remaining.slice(0, 100) }),
    });
    if (!response.ok) throw new Error("merge");
    const result = z
      .object({ accepted: z.array(z.uuid()), deferred: z.boolean() })
      .parse(await response.json());
    const accepted = new Set(result.accepted);
    remaining = remaining.filter((event) => !accepted.has(event.id));
    localStorage.setItem(
      ARTICLE_GUEST_KEY,
      JSON.stringify({ version: 1, events: remaining }),
    );
    notifyArticleHistory();
    if (result.deferred) return false;
    if (!accepted.size) throw new Error("merge");
  }
  return true;
}
