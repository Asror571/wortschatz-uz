import { expect, it } from "vitest";
import { readRecords, saveBest, recordKey } from "../lib/games/records";
it("ignores damaged or impossible persisted game scores", () => {
  expect(readRecords("broken")).toEqual({});
  expect(
    readRecords(
      '{"typing":{"correct":6,"total":5},"quiz":{"correct":2,"total":5}}',
    ),
  ).toEqual({ quiz: { correct: 2, total: 5 } });
  expect(saveBest({}, "quiz", { correct: NaN, total: 0 })).toEqual({});
});
it("keeps best accuracy and prefers a larger sample on a tie", () => {
  const first = saveBest({}, "quiz", { correct: 4, total: 5 });
  expect(saveBest(first, "quiz", { correct: 3, total: 5 })).toEqual(first);
  expect(saveBest(first, "quiz", { correct: 8, total: 10 })).toEqual({
    quiz: { correct: 8, total: 10 },
  });
  expect(recordKey("guest")).not.toBe(recordKey("account-id"));
});
