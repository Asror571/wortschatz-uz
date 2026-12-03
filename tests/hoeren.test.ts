import { describe, expect, it } from "vitest";
import { HOEREN_LEVELS, HOEREN_TRACKS } from "../lib/hoeren/tracks";

describe("Hören A1-C2 curriculum", () => {
  it("covers every CEFR level from A1 (basic) to C2 (expert)", () => {
    for (const lvl of HOEREN_LEVELS) {
      expect(HOEREN_TRACKS.some((t) => t.level === lvl)).toBe(true);
    }
  });

  it("provides German transcript, Uzbek translation, key vocab, and valid questions for every track", () => {
    for (const track of HOEREN_TRACKS) {
      expect(track.transcript_de.trim().length).toBeGreaterThan(20);
      expect(track.transcript_uz.trim().length).toBeGreaterThan(20);
      expect(track.vocab.length).toBeGreaterThanOrEqual(2);
      expect(track.questions.length).toBeGreaterThanOrEqual(3);
      for (const q of track.questions) {
        expect(q.options).toContain(q.correct_answer);
        expect(q.explanation_uz.trim().length).toBeGreaterThan(10);
      }
    }
  });
});
