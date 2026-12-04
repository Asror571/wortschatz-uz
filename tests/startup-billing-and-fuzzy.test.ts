import { describe, expect, it } from "vitest";
import {
  getAllSeoWordSlugs,
  getSeoWordEntry,
  levenshteinDistance,
  searchUnifiedGermanWords,
} from "@/lib/search/german-search";
import {
  createPaymentCheckout,
  formatUzs,
  LUMMEO_PLANS,
} from "@/lib/billing/payments";
import {
  canPerformSearch,
  createDefaultEntitlement,
  FREE_DAILY_SEARCH_LIMIT,
} from "@/lib/billing/entitlements";

describe("Fuzzy search, reviewed status & SEO helpers", () => {
  it("computes Levenshtein distance and matches German typos cleanly", () => {
    expect(levenshteinDistance("lernen", "lerrnen")).toBe(1);
    const hits = searchUnifiedGermanWords("Entsheidung", "de", []);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].lemma).toBe("Entscheidung");
    expect(hits[0].status).toBe("reviewed");
  });

  it("exposes SEO slugs and entries for public /de/<word> pages", () => {
    const slugs = getAllSeoWordSlugs();
    expect(slugs).toContain("buch");
    expect(slugs).toContain("lernen");
    const entry = getSeoWordEntry("buch");
    expect(entry?.article).toBe("das");
    expect(entry?.senses?.length).toBeGreaterThanOrEqual(2);
  });
});

describe("Startup billing abstraction & Freemium entitlements", () => {
  it("provides 3 plans with yearly recommended and formats UZS prices", () => {
    expect(LUMMEO_PLANS.length).toBe(3);
    expect(LUMMEO_PLANS.find((p) => p.recommended)?.id).toBe("yearly");
    expect(formatUzs(144000)).toBe("144 000 so‘m");
  });

  it("creates test-mode checkout across Payme/Click/Uzum/Test adapters", () => {
    const payme = createPaymentCheckout("payme", "yearly", "u1");
    expect(payme.provider).toBe("payme");
    expect(payme.plan.id).toBe("yearly");
    expect(payme.status).toBe("activated_test");

    const uzum = createPaymentCheckout("uzum", "monthly", "u1");
    expect(uzum.orderId).toContain("lum_uzum_");
  });

  it("enforces free daily search limit and lifts it for Premium", () => {
    const free = createDefaultEntitlement();
    expect(canPerformSearch(free)).toBe(true);
    expect(
      canPerformSearch({ ...free, dailySearchCount: FREE_DAILY_SEARCH_LIMIT }),
    ).toBe(false);
    expect(
      canPerformSearch({
        ...free,
        isPremium: true,
        dailySearchCount: FREE_DAILY_SEARCH_LIMIT + 50,
      }),
    ).toBe(true);
  });
});
