import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import uz from "../data/uz.json";
import en from "../data/en.json";
import ru from "../data/ru.json";
import { parseLocale, type Locale } from "../shared/i18n/locales";
let locale: Locale = "uz";
const listeners = new Set<() => void>();
const catalogs = { uz, en, ru };
function publish(value: Locale) {
  locale = value;
  listeners.forEach((listener) => listener());
}
export const getAppLocale = () => locale;
export async function loadLocale() {
  try {
    publish(parseLocale(await AsyncStorage.getItem("wortschatz.locale.v1")));
  } catch {
    /* Device default remains Uzbek if optional storage is unavailable. */
  }
}
export async function changeLocale(value: Locale) {
  await AsyncStorage.setItem("wortschatz.locale.v1", value);
  publish(value);
}
export function useAppLocale() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => locale,
    () => "uz" as Locale,
  );
}
export function t(
  key: keyof typeof uz,
  values: Record<string, string | number> = {},
) {
  let value = catalogs[locale][key];
  for (const [key, replacement] of Object.entries(values))
    value = value.replaceAll(`{${key}}`, String(replacement));
  return value;
}
