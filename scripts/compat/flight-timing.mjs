import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Next 16.4.6 bundles React's unguarded errored/aborted development tracks.
// https://github.com/react/react/issues/37561
// Remove this workaround when the bundled React fix is released.
export function guardFlightTimings(source) {
  const marker = "if (supportsUserTiming) {";
  const occurrences = [...source.matchAll(/if \(supportsUserTiming\) \{/g)];
  if (!occurrences.length) {
    if (
      (source.match(/\/\* wortschatz-flight-timing \*\//g) ?? []).length === 2
    )
      return source;
    throw new Error(
      "Flight timing bundle changed; review the compatibility patch.",
    );
  }
  if (occurrences.length !== 2)
    throw new Error("Unexpected Flight timing guards.");
  let result = source;
  for (const match of occurrences.reverse()) {
    const start = match.index;
    const body = source.slice(start, start + 4500);
    const measure = body.indexOf("performance.measure(");
    const end = body.slice(measure).match(/end: (childrenEndTime[\w$]*)/);
    if (
      measure < 0 ||
      !end ||
      !/"Error"|"Aborted"/.test(body.slice(0, measure))
    ) {
      throw new Error("Unrecognized Flight timing branch.");
    }
    const name = end[1];
    const replacement = `if (supportsUserTiming && Number.isFinite(${name}) && ${name} >= 0) { /* wortschatz-flight-timing */`;
    result =
      result.slice(0, start) +
      replacement +
      result.slice(start + marker.length);
  }
  return result;
}

export function applyFlightTimingPatch() {
  const require = createRequire(import.meta.url);
  const manifest = require.resolve("next/package.json");
  const version = JSON.parse(readFileSync(manifest, "utf8")).version;
  if (version !== "16.4.6")
    throw new Error(
      "Review the Flight timing workaround before changing Next.js version.",
    );
  const updates = [];
  for (const bundler of ["turbopack", "webpack"])
    for (const suffix of ["", "-experimental"])
      for (const runtime of ["browser", "edge"]) {
        const name = `react-server-dom-${bundler}`;
        const path = join(
          dirname(manifest),
          "dist",
          "compiled",
          name + suffix,
          "cjs",
          `${name}-client.${runtime}.development.js`,
        );
        const original = readFileSync(path, "utf8");
        updates.push({ path, original, patched: guardFlightTimings(original) });
      }
  // Validate every expected bundle before writing any of them.
  for (const item of updates)
    if (item.original !== item.patched) writeFileSync(item.path, item.patched);
  console.log("Flight development timing guards verified (8 bundles).");
}
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
)
  applyFlightTimingPatch();
