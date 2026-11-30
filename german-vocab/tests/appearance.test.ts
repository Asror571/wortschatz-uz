import { expect, it } from "vitest";
import {
  appearanceSchema,
  resolveTheme,
  lightColors,
  darkColors,
} from "../mobile/src/lib/appearance";
function contrast(a: string, b: string) {
  const luminance = (hex: string) => {
    const rgb = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
it("appearance defaults upgrade an empty preference object without touching learning data", () => {
  expect(appearanceSchema.parse({})).toEqual({
    theme: "system",
    largeText: false,
    diagnostics: false,
  });
  expect(appearanceSchema.safeParse({ theme: "unexpected" }).success).toBe(
    false,
  );
  expect(appearanceSchema.safeParse({ largeText: "true" }).success).toBe(false);
});
it("system theme follows OS while explicit themes remain selected", () => {
  expect(resolveTheme("system", "dark")).toBe("dark");
  expect(resolveTheme("system", null)).toBe("light");
  expect(resolveTheme("light", "dark")).toBe("light");
  expect(resolveTheme("dark", "light")).toBe("dark");
});
for (const [name, c] of Object.entries({
  light: lightColors,
  dark: darkColors,
})) {
  it(`${name} text, controls and all article symbols meet AA contrast`, () => {
    for (const fg of [c.ink, c.muted, c.blue, c.der, c.die, c.das, c.notice])
      for (const bg of [c.bg, c.surface])
        expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onBlue, c.blue)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.blue, c.pale)).toBeGreaterThanOrEqual(4.5);
  });
}
