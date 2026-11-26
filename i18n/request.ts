import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { parseLocale } from "@/lib/i18n/locales";
export default getRequestConfig(async () => {
  const locale = parseLocale((await cookies()).get("wortschatz_locale")?.value);
  const messages =
    locale === "en"
      ? (await import("../messages/en.json")).default
      : locale === "ru"
        ? (await import("../messages/ru.json")).default
        : (await import("../messages/uz.json")).default;
  return { locale, messages };
});
