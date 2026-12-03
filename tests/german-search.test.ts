import { describe, expect, it } from "vitest";
import {
  normalizeGermanSearch,
  searchCollocations,
  searchGrammarTopics,
  searchUnifiedGermanWords,
} from "@/lib/search/german-search";

describe("Wisdom-style German-Uzbek Search Engine", () => {
  it("normalizes German umlauts, ß, and Uzbek apostrophe variants", () => {
    expect(normalizeGermanSearch("Über")).toBe("uber");
    expect(normalizeGermanSearch("ueber")).toBe("uber");
    expect(normalizeGermanSearch("Straße")).toBe("strasse");
    expect(normalizeGermanSearch("o‘rganmoq")).toBe("o'rganmoq");
    expect(normalizeGermanSearch("o'rganmoq")).toBe("o'rganmoq");
  });

  it("finds German words with umlaut-tolerant input and ranks exact matches first", () => {
    const hits = searchUnifiedGermanWords("horen", "de", []);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].lemma).toBe("hören");
    expect(hits[0].enrichment?.differenceUz?.pair).toContain("hören");
  });

  it("supports Uzbek-to-German reverse search with apostrophe tolerance", () => {
    const hits = searchUnifiedGermanWords("o'rganmoq", "uz", []);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].lemma).toBe("lernen");
  });

  it("searches German grammar topics and collocations cleanly", () => {
    const gr = searchGrammarTopics("perfekt");
    expect(gr.some((g) => g.id === "gr-perfekt")).toBe(true);

    const col = searchCollocations("Entscheidung");
    expect(col.some((c) => c.german === "eine Entscheidung treffen")).toBe(
      true,
    );
  });
});
