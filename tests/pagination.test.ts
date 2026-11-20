import { it, expect } from "vitest";
import { readPages } from "../lib/learning/pagination";
it("loads beyond 1000 and preserves all ordered rows", async () => {
  const rows = Array.from({ length: 1501 }, (_, i) => i);
  const result = await readPages(async (from, to) => ({
    data: rows.slice(from, to + 1),
    error: null,
  }));
  expect(result.data).toEqual(rows);
  expect(result.error).toBeNull();
});
it("fails closed on partial query errors or safety bound", async () => {
  expect(
    (
      await readPages(
        async (from) => ({
          data: from ? null : [1, 2],
          error: from ? new Error("db") : null,
        }),
        2,
      )
    ).data,
  ).toEqual([]);
  expect(
    (await readPages(async () => ({ data: [1], error: null }), 1, 2)).error,
  ).toBeInstanceOf(Error);
});
