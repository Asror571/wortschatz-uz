import { describe, expect, it, beforeEach } from "vitest";
import { z } from "zod";
import {
  callLlmJson,
  detectSearchDirection,
  LlmRateLimitError,
  LlmValidationError,
  prepareSearchIndex,
  resetLlmClientState,
  searchPreparedIndex,
  type SearchableWord,
} from "@/packages/api-client";

describe("Phase 2 Search Engine (10k words p95 + ranking + tolerance)", () => {
  const sampleCorpus: SearchableWord[] = [
    { id: "1", lemma: "Hallo", pos: "Ibora", cefr: "A1", translationUz: "salom", frequencyRank: 5 },
    { id: "2", lemma: "Hallo zusammen", pos: "Ibora", cefr: "A1", translationUz: "hammaga salom", frequencyRank: 120 },
    { id: "3", lemma: "Halle", article: "die", pos: "Ot", cefr: "A2", translationUz: "zal", frequencyRank: 900 },
    { id: "4", lemma: "Straße", article: "die", pos: "Ot", cefr: "A1", translationUz: "ko‘cha", frequencyRank: 30 },
    { id: "5", lemma: "über", pos: "Predlog", cefr: "A1", translationUz: "ustida, haqida", frequencyRank: 20 },
    { id: "6", lemma: "Haus", article: "das", pos: "Ot", cefr: "A1", translationUz: "uy", frequencyRank: 10 },
    { id: "7", lemma: "Hausaufgabe", article: "die", pos: "Ot", cefr: "A1", translationUz: "uy vazifasi", frequencyRank: 300 },
    { id: "8", lemma: "Haustier", article: "das", pos: "Ot", cefr: "A1", translationUz: "uy hayvoni", frequencyRank: 500 },
  ];

  it("ranks exact > prefix > frequency_rank > fuzzy", () => {
    const idx = prepareSearchIndex(sampleCorpus);
    const { results } = searchPreparedIndex(idx, "haus", "de", 10);
    expect(results[0]?.lemma).toBe("Haus");
    expect(results[0]?.matchType).toBe("exact");
    // Among prefix matches, Hausaufgabe (rank 300) beats Haustier (rank 500)
    expect(results[1]?.lemma).toBe("Hausaufgabe");
    expect(results[2]?.lemma).toBe("Haustier");
  });

  it("handles umlauts, ß, and typo tolerance cleanly", () => {
    const idx = prepareSearchIndex(sampleCorpus);
    expect(searchPreparedIndex(idx, "strasse", "de").results[0]?.lemma).toBe("Straße");
    expect(searchPreparedIndex(idx, "ueber", "de").results[0]?.lemma).toBe("über");
    expect(searchPreparedIndex(idx, "halo", "de").results[0]?.lemma).toBe("Hallo");
  });

  it("auto-detects German vs Uzbek direction by script and diacritics", () => {
    expect(detectSearchDirection("Straße", "auto")).toBe("de");
    expect(detectSearchDirection("der Apfel", "auto")).toBe("de");
    expect(detectSearchDirection("o‘qish", "auto")).toBe("uz");
    expect(detectSearchDirection("китоб", "auto")).toBe("uz");
    expect(detectSearchDirection("hallo", "uz")).toBe("uz");
  });

  it("achieves p95 search latency < 300ms across 10,000 words", () => {
    const tenThousand: SearchableWord[] = [...sampleCorpus];
    for (let i = 0; i < 10_000; i++) {
      tenThousand.push({
        id: `w-${i}`,
        lemma: `Wort${i}beispiel`,
        article: i % 3 === 0 ? "der" : i % 3 === 1 ? "die" : "das",
        pos: "Ot (Nomen)",
        cefr: "A2",
        translationUz: `soz_${i} tarjima`,
        frequencyRank: i + 100,
      });
    }

    const index = prepareSearchIndex(tenThousand);
    const queries = [
      "hallo",
      "strasse",
      "wort42",
      "haus",
      "halo",
      "kocha",
      "wort999",
      "ueber",
      "apfel",
      "wort5000beispiel",
    ];

    const timings: number[] = [];
    for (let run = 0; run < 4; run++) {
      for (const q of queries) {
        const t0 = performance.now();
        searchPreparedIndex(index, q, "auto", 20);
        timings.push(performance.now() - t0);
      }
    }

    timings.sort((a, b) => a - b);
    const p95 = timings[Math.floor(timings.length * 0.95)];
    expect(p95).toBeLessThan(300);
  });
});

describe("Phase 2 Provider-Agnostic LLM Client", () => {
  beforeEach(() => {
    resetLlmClientState();
  });

  const outSchema = z.object({
    translation: z.string().min(1),
  });

  it("retries once when the first response fails JSON/Zod validation and caches valid results", async () => {
    let calls = 0;
    const transport = async () => {
      calls += 1;
      if (calls === 1) return "{not valid json";
      return JSON.stringify({ translation: "Salom dunyo" });
    };

    const first = await callLlmJson(
      {
        schema: outSchema,
        systemPrompt: "sys",
        userPrompt: "Hallo Welt",
        userKey: "u1",
      },
      transport,
    );
    expect(first.data.translation).toBe("Salom dunyo");
    expect(first.attempts).toBe(2);
    expect(first.cached).toBe(false);

    const second = await callLlmJson(
      {
        schema: outSchema,
        systemPrompt: "sys",
        userPrompt: "Hallo Welt",
        userKey: "u1",
      },
      transport,
    );
    expect(second.cached).toBe(true);
    expect(calls).toBe(2);
  });

  it("throws LlmValidationError after retry failure and enforces per-user rate limits", async () => {
    const badTransport = async () => JSON.stringify({ wrongField: 123 });
    await expect(
      callLlmJson(
        {
          schema: outSchema,
          systemPrompt: "sys",
          userPrompt: "bad",
          userKey: "u2",
          rateLimitPerMinute: 1,
        },
        badTransport,
      ),
    ).rejects.toBeInstanceOf(LlmValidationError);

    await expect(
      callLlmJson(
        {
          schema: outSchema,
          systemPrompt: "sys",
          userPrompt: "second-request",
          userKey: "u2",
          rateLimitPerMinute: 1,
        },
        badTransport,
      ),
    ).rejects.toBeInstanceOf(LlmRateLimitError);
  });
});
