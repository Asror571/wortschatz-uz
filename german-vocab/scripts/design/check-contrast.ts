import { writeFileSync } from "node:fs";
import { design } from "../../lib/design/tokens";
import { contrastRatio } from "../../lib/design/contrast";
const results: {
  theme: string;
  role: string;
  ratio: number;
  minimum: number;
}[] = [];
for (const [theme, palette] of Object.entries({
  light: design.light,
  dark: design.dark,
})) {
  const check = (
    role: string,
    foreground: string,
    background: string,
    minimum = 4.5,
  ) => {
    const ratio = contrastRatio(foreground, background);
    if (ratio < minimum)
      throw new Error(`${theme} ${role}: ${ratio.toFixed(2)} < ${minimum}`);
    results.push({
      theme,
      role,
      ratio: Math.round(ratio * 100) / 100,
      minimum,
    });
  };
  for (const role of [
    "ink",
    "muted",
    "blue",
    "accent",
    "green",
    "red",
    "notice",
    "der",
    "die",
    "das",
  ] as const)
    for (const background of ["bg", "surface"] as const)
      check(`${role}/${background}`, palette[role], palette[background]);
  check("primary", palette.onBlue, palette.blue);
  check("primary-hover", palette.onBlue, palette.blueHover);
  check("secondary", palette.blue, palette.pale);
  check("accent", palette.onAccent, palette.accent);
  check("hero", palette.onHero, palette.hero);
  check("hero-muted", palette.onHeroMuted, palette.hero);
  check("input-boundary", palette.controlBorder, palette.surface, 3);
  check("progress", palette.blue, palette.skeleton, 3);
}
writeFileSync(
  new URL("../../docs/design-contrast-report.json", import.meta.url),
  JSON.stringify({ standard: "WCAG AA", results }, null, 2) + "\n",
);
console.log(`Passed ${results.length} light/dark contrast checks`);
