import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contrastRatio } from "../lib/design/contrast";

/**
 * Parses only the light-theme `:root` block of packages/ui-tokens/css-vars.css
 * (the first `{ ... }` block in the file) into a var-name -> opaque hex map.
 * Non-opaque values (rgba(...), gradients) are skipped since contrastRatio only
 * accepts six-digit hex.
 */
function readLightTokens() {
  const css = readFileSync(
    join(__dirname, "../packages/ui-tokens/css-vars.css"),
    "utf8",
  );
  const block = css.slice(css.indexOf("{"), css.indexOf("}"));
  const tokens: Record<string, string> = {};
  for (const m of block.matchAll(/--(lm-[a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    tokens[m[1]] = m[2].toLowerCase();
  }
  return tokens;
}

describe("packages/ui-tokens/css-vars.css: light theme text-on-tint pairs meet WCAG AA", () => {
  const t = readLightTokens();

  // Real badge/chip pairs rendered across the app (ArticleChip, StreakChip,
  // and the primary/amber "soft" badges used throughout landing + lesson UI).
  // Caught by Lighthouse's color-contrast audit on the live homepage but not
  // by tests/design.test.ts, which only covers a separate, unrelated token set.
  const pairs: [string, string][] = [
    ["lm-primary", "lm-primary-soft"],
    ["lm-primary", "lm-surface-muted"],
    ["lm-primary", "lm-surface"],
    ["lm-primary", "lm-bg"],
    ["lm-amber-edge", "lm-amber-soft"],
    ["lm-amber-edge", "lm-surface"],
    ["lm-der-text", "lm-der-bg"],
    ["lm-die-text", "lm-die-bg"],
    ["lm-das-text", "lm-das-bg"],
  ];

  for (const [fg, bg] of pairs) {
    it(`${fg} on ${bg} is readable`, () => {
      expect(t[fg], `missing token ${fg}`).toBeDefined();
      expect(t[bg], `missing token ${bg}`).toBeDefined();
      expect(
        contrastRatio(t[fg], t[bg]),
        `${fg} (${t[fg]}) on ${bg} (${t[bg]})`,
      ).toBeGreaterThanOrEqual(4.5);
    });
  }
});
