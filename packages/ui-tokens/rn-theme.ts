import tokens from "./tokens.json";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedThemeMode = "light" | "dark";

export const rnLightTheme = {
  mode: "light" as const,
  colors: tokens.themes.light,
  brand: tokens.brand,
  articles: tokens.articles,
  spacing: tokens.spacing,
  radius: tokens.radius,
  typography: tokens.typography,
  motion: tokens.motion,
};

export const rnDarkTheme = {
  mode: "dark" as const,
  colors: tokens.themes.dark,
  brand: tokens.brand,
  articles: tokens.articles,
  spacing: tokens.spacing,
  radius: tokens.radius,
  typography: tokens.typography,
  motion: tokens.motion,
};

export type RnTheme = typeof rnLightTheme | typeof rnDarkTheme;

export function getRnTheme(mode: ResolvedThemeMode): RnTheme {
  return mode === "dark" ? rnDarkTheme : rnLightTheme;
}
