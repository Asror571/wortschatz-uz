/**
 * @lummeo/core — Shared cross-platform core for Web (Next.js) and Mobile (Expo).
 * Single source of truth for German-Uzbek fuzzy search, billing feature flag,
 * article color tokens, and API client.
 */
export * from "../../lib/search/german-search";
export * from "../../lib/billing/entitlements";

export const ARTICLE_TOKENS = {
  der: { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE", labelUz: "erkak" },
  die: { bg: "#FFF1F2", text: "#BE123C", border: "#FECDD3", labelUz: "ayol" },
  das: {
    bg: "#F0FDF4",
    text: "#15803D",
    border: "#BBF7D0",
    labelUz: "neytral",
  },
} as const;

export function createLummeoApiClient(baseUrl: string) {
  const clean = baseUrl.replace(/\/$/, "");
  return {
    async lookupWord(q: string, direction: "both" | "de" | "uz" = "both") {
      const res = await fetch(`${clean}/api/words/lookup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q, direction }),
      });
      return res.json();
    },
    async translate(
      text: string,
      direction: "uz-de" | "de-uz",
      style: "natural" | "formal_sie" | "informal_du" | "exam_goethe",
    ) {
      const res = await fetch(`${clean}/api/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, direction, style }),
      });
      return res.json();
    },
    ttsUrl(germanText: string) {
      return `${clean}/api/tts?text=${encodeURIComponent(germanText.trim())}`;
    },
  };
}
