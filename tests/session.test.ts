import { describe, expect, it } from "vitest";
import {
  guidedMode,
  firstAttempts,
  spacedRepair,
} from "../lib/learning/session";
import source from "./fixtures/lesson1.json";
import { wordSchema } from "../lib/learning/schema";
const words = source.map((w) => wordSchema.parse(w));
describe("guided retrieval", () => {
  it("moves from recognition to production as familiarity grows", () => {
    expect(guidedMode(words[0], words, 1, false)).toBe("multiple_choice_de_uz");
    expect(guidedMode(words[0], words, 2, false)).toBe("multiple_choice_uz_de");
    expect(guidedMode(words[0], words, 3, false)).toBe("typing");
    expect(guidedMode(words[0], words, 5, false)).toBe("typing");
  });
  it("uses productive recall for repair and never offers an empty choice set", () => {
    expect(guidedMode(words[0], words, 1, true)).toBe("typing");
    expect(guidedMode(words[0], [words[0]], 1, false)).toBe("typing");
  });
  it("keeps the original mistake when a repair succeeds, without dropping other words", () => {
    const attempts = [
      { word: words[0], correct: false },
      { word: words[1], correct: true },
      { word: words[0], correct: true },
    ];
    expect(firstAttempts(attempts)).toEqual(attempts.slice(0, 2));
    expect(attempts).toHaveLength(3);
  });
});

describe("mixed new-word batches", () => {
  it("alternates both recognition directions with productive recall", () => {
    expect(
      Array.from({ length: 6 }, (_, i) =>
        guidedMode(words[0], words, 1, false, i),
      ),
    ).toEqual([
      "multiple_choice_de_uz",
      "multiple_choice_uz_de",
      "typing",
      "multiple_choice_de_uz",
      "multiple_choice_uz_de",
      "typing",
    ]);
  });
  it("keeps repairs productive and falls back when choices are unavailable", () => {
    expect(guidedMode(words[0], words, 1, true, 4)).toBe("typing");
    expect(guidedMode(words[0], [words[0]], 1, false, 1)).toBe("typing");
    expect(guidedMode(words[0], words, 3, false, 0)).toBe("typing");
  });
});

describe("spaced mistake repair", () => {
  it("leaves two intervening words without mutating the queue", () => {
    const queue = ["b", "c", "d"];
    expect(spacedRepair(queue, "a")).toEqual(["b", "c", "a", "d"]);
    expect(queue).toEqual(["b", "c", "d"]);
  });
  it("still repairs a short or final queue", () => {
    expect(spacedRepair(["b"], "a")).toEqual(["b", "a"]);
    expect(spacedRepair([], "a")).toEqual(["a"]);
  });
});
