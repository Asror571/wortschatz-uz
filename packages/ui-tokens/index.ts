import tokens from "./tokens.json";

export { tokens };
export { lummeoTailwindPreset } from "./tailwind.preset";
export {
  rnLightTheme,
  rnDarkTheme,
  getRnTheme,
  type ThemeMode,
  type ResolvedThemeMode,
  type RnTheme,
} from "./rn-theme";

export type GermanArticle = keyof typeof tokens.articles;

export function getArticleMeta(article: GermanArticle) {
  return tokens.articles[article];
}
