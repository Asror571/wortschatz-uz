import { describe, expect, it } from "vitest";
import { design, progressFraction, choiceIndex } from "../lib/design/tokens";
import { contrastRatio } from "../lib/design/contrast";
import fontReport from "../docs/design-font-report.json";
describe("design acceptance thresholds", () => {
  for (const [name, c] of Object.entries({
    light: design.light,
    dark: design.dark,
  })) {
    it(`${name}: every semantic text role meets AA, including articles`, () => {
      for (const color of [
        c.ink,
        c.muted,
        c.blue,
        c.accent,
        c.green,
        c.red,
        c.notice,
        c.der,
        c.die,
        c.das,
      ])
        for (const bg of [c.bg, c.surface])
          expect(
            contrastRatio(color, bg),
            `${color} on ${bg}`,
          ).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.onHero, c.hero)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.onHeroMuted, c.hero)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.onBlue, c.blueHover)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.onBlue, c.blue)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.blue, c.pale)).toBeGreaterThanOrEqual(4.5);
      for (const bg of [c.bg, c.surface])
        expect(contrastRatio(c.controlBorder, bg)).toBeGreaterThanOrEqual(3);
    });
  }
  it("uses 44px+ targets and symbols independently of article colors", () => {
    expect(design.target).toBeGreaterThanOrEqual(44);
    expect(new Set(Object.values(design.articles)).size).toBe(3);
  });
  it("covers German and Uzbek Latin/Cyrillic in the actual generated fonts", () => {
    expect(fontReport.missing_glyphs).toEqual([]);
    expect(fontReport.required_glyphs).toContain("ҚқҒғҲҳ");
  });
  it("clamps invalid or out-of-range progress without NaN in accessibility values", () => {
    for (const [value, total, expected] of [
      [1, 0, 0],
      [-1, 5, 0],
      [20, 5, 1],
      [5, 10, 0.5],
      [NaN, 5, 0],
      [1, Infinity, 0],
    ])
      expect(progressFraction(value, total)).toBe(expected);
  });
  it("navigates selections with arrows/Home/End, skipping disabled items", () => {
    const xs = [
      { id: "a", label: "a" },
      { id: "b", label: "b", disabled: true },
      { id: "c", label: "c" },
    ];
    expect(choiceIndex(xs, "a", "ArrowRight")).toBe(2);
    expect(choiceIndex(xs, "a", "ArrowLeft")).toBe(2);
    expect(choiceIndex(xs, "c", "ArrowRight")).toBe(0);
    expect(choiceIndex(xs, "c", "Home")).toBe(0);
    expect(choiceIndex(xs, "a", "End")).toBe(2);
    expect(choiceIndex(xs, "missing", "ArrowRight")).toBe(0);
    expect(choiceIndex([], "a", "ArrowRight")).toBe(-1);
    expect(
      choiceIndex([{ id: "b", label: "b", disabled: true }], "b", "Home"),
    ).toBe(-1);
  });
});
