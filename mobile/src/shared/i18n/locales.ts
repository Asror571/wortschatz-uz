export const locales = ["uz", "ru", "en"] as const;
export type Locale = (typeof locales)[number];
export const localeNames: Record<Locale, string> = {
  uz: "O‘zbekcha",
  ru: "Русский",
  en: "English",
};
export function parseLocale(value: unknown): Locale {
  return value === "ru" || value === "en" ? value : "uz";
}
