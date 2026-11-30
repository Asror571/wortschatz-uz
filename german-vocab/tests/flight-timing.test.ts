import { describe, it, expect } from "vitest";
import { runInNewContext } from "node:vm";
import { guardFlightTimings } from "../scripts/compat/flight-timing.mjs";
const source = `
function errored(childrenEndTimeErrored) { if (supportsUserTiming) { const status="Error"; performance.measure(status,{start:0,end: childrenEndTimeErrored}); } }
function aborted(childrenEndTimeAborted) { if (supportsUserTiming) { const status="Aborted"; performance.measure(status,{start:0,end: childrenEndTimeAborted}); } }
({errored,aborted});`;
function load(code: string) {
  const calls: string[] = [];
  const functions = runInNewContext(code, {
    supportsUserTiming: true,
    performance: {
      measure(name: string, options: { start: number; end: number }) {
        performance.measure(name, options);
        calls.push(name);
      },
    },
  }) as Record<"errored" | "aborted", (end: number) => void>;
  return { calls, functions };
}
describe("bundled React development timing compatibility", () => {
  it("reproduces the native error and skips only invalid timing entries", () => {
    expect(() => load(source).functions.errored(-Infinity)).toThrow();
    const { calls, functions } = load(guardFlightTimings(source));
    for (const fn of Object.values(functions))
      for (const value of [-Infinity, -1, NaN, Infinity]) fn(value);
    expect(calls).toEqual([]);
    functions.errored(0);
    functions.aborted(1);
    expect(calls).toEqual(["Error", "Aborted"]);
  });
  it("is idempotent and rejects an unknown bundle instead of silently patching it", () => {
    const patched = guardFlightTimings(source);
    expect(guardFlightTimings(patched)).toBe(patched);
    expect(() => guardFlightTimings("unrecognized source")).toThrow();
    expect(() => guardFlightTimings(source + source)).toThrow();
  });
});
