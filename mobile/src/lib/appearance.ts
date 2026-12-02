import { design, type Palette } from "../shared/design/tokens";
import { z } from "zod";

export const appearanceSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("system"),
  diagnostics: z.boolean().default(false),
  largeText: z.boolean().default(false),
});

export type AppearanceSettings = z.infer<typeof appearanceSchema>;

export interface FigmaTokens {
  bg: string;
  card: string;
  text: string;
  muted: string;
  line: string;
  lineStrong: string;
  soft: string;
  track: string;
  indigo: string;
  indigoSoft: string;
  hero: string;
  heroBorder: string;
  amber: string;
  amberEdge: string;
  amberTextOnFill: string;
  amberSoft: string;
  amberText: string;
  primary: string;
  primaryEdge: string;
  green: string;
  greenEdge: string;
  coral: string;
  coralEdge: string;
  derBg: string;
  derText: string;
  dieBg: string;
  dieText: string;
  dasBg: string;
  dasText: string;
}

export const figmaLight: FigmaTokens = {
  bg: "#F7F8FC",
  card: "#FFFFFF",
  text: "#24263B",
  muted: "#686B7D",
  line: "#E9EAF1",
  lineStrong: "#D6D8E4",
  soft: "#F6F6FA",
  track: "#EFEDF7",
  indigo: "#6654C9",
  indigoSoft: "#EFECFC",
  hero: "#F0EDFC",
  heroBorder: "#E4DEF7",
  amber: "#F7B42C",
  amberEdge: "#B97610",
  amberTextOnFill: "#352302",
  amberSoft: "#FFF4DF",
  amberText: "#956014",
  primary: "#4F46E5",
  primaryEdge: "#3730A3",
  green: "#22C55E",
  greenEdge: "#15803D",
  coral: "#F43F5E",
  coralEdge: "#BE123C",
  derBg: "#DBEAFE",
  derText: "#1D4ED8",
  dieBg: "#FFE4E6",
  dieText: "#BE123C",
  dasBg: "#DCFCE7",
  dasText: "#166534",
};

export const figmaDark: FigmaTokens = {
  bg: "#0B1020",
  card: "#151B33",
  text: "#F0EFFB",
  muted: "#ABB0C6",
  line: "#29304C",
  lineStrong: "#3D4562",
  soft: "#1D2440",
  track: "#29304B",
  indigo: "#B3A5FF",
  indigoSoft: "#2B2552",
  hero: "#231E41",
  heroBorder: "#3A315D",
  amber: "#F7B42C",
  amberEdge: "#B97610",
  amberTextOnFill: "#352302",
  amberSoft: "#3B2D1B",
  amberText: "#F5C36F",
  primary: "#4F46E5",
  primaryEdge: "#3730A3",
  green: "#22C55E",
  greenEdge: "#15803D",
  coral: "#F43F5E",
  coralEdge: "#BE123C",
  derBg: "#1E3A8A",
  derText: "#93C5FD",
  dieBg: "#4C0519",
  dieText: "#FDA4AF",
  dasBg: "#14532D",
  dasText: "#86EFAC",
};

export const lightColors: Palette = {
  ...design.light,
  bg: figmaLight.bg,
  surface: figmaLight.card,
  ink: figmaLight.text,
  muted: figmaLight.muted,
  blue: figmaLight.primary,
  onBlue: "#FFFFFF",
  pale: figmaLight.indigoSoft,
  border: figmaLight.line,
  accent: figmaLight.amber,
  green: figmaLight.green,
  red: figmaLight.coral,
  der: figmaLight.derText,
  die: figmaLight.dieText,
  das: figmaLight.dasText,
  hero: figmaLight.hero,
  onHero: figmaLight.text,
  onHeroMuted: figmaLight.muted,
};

export type Colors = Palette;

export const darkColors: Colors = {
  ...design.dark,
  bg: figmaDark.bg,
  surface: figmaDark.card,
  ink: figmaDark.text,
  muted: figmaDark.muted,
  blue: figmaDark.indigo,
  onBlue: "#151B33",
  pale: figmaDark.indigoSoft,
  border: figmaDark.line,
  accent: figmaDark.amber,
  green: figmaDark.green,
  red: figmaDark.coral,
  der: "#60A5FA",
  die: "#FB7185",
  das: "#4ADE80",
  hero: figmaDark.hero,
  onHero: figmaDark.text,
  onHeroMuted: figmaDark.muted,
};

export function resolveTheme(
  theme: AppearanceSettings["theme"],
  system: string | null | undefined,
) {
  return theme === "system" ? (system === "dark" ? "dark" : "light") : theme;
}
