import { describe, expect, it } from "vitest";
import {
  normalizeGermanSpeech,
  scorePronunciation,
} from "../lib/audio/pronunciation";

describe("German pronunciation scoring", () => {
  it("normalizes punctuation and casing cleanly", () => {
    expect(normalizeGermanSpeech("Der Hund!")).toBe("der hund");
    expect(normalizeGermanSpeech("„das  Auge“")).toBe("das auge");
  });

  it("scores exact German word + article at 100%", () => {
    const res = scorePronunciation("der Hund", ["Der Hund"]);
    expect(res.score).toBe(100);
    expect(res.passed).toBe(true);
    expect(res.feedback).toBe("excellent");
    expect(res.matchedArticle).toBe(true);
  });

  it("handles umlauts and eszett variants fairly", () => {
    const res = scorePronunciation("die Straße", ["die Strasse"]);
    expect(res.score).toBe(100);
    expect(res.passed).toBe(true);
    expect(res.feedback).toBe("excellent");
  });

  it("gives good score when noun is clear without article and flags missing article", () => {
    const res = scorePronunciation("das Buch", ["Buch"]);
    expect(res.score).toBe(90);
    expect(res.passed).toBe(true);
    expect(res.matchedArticle).toBe(false);
  });

  it("asks to retry on unrelated speech", () => {
    const res = scorePronunciation("der Schmetterling", ["hallo welt"]);
    expect(res.passed).toBe(false);
    expect(res.feedback).toBe("retry");
  });
});
