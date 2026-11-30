"use client";
import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { locales, localeNames, parseLocale } from "@/lib/i18n/locales";
import { Card } from "@/components/ui/primitives";
export function Language() {
  const locale = useLocale(),
    t = useTranslations("Locale"),
    router = useRouter(),
    [pending, startTransition] = useTransition(),
    [error, setError] = useState(false);
  return (
    <Card className="mt-5 p-5">
      <label htmlFor="interface-language" className="font-semibold">
        {t("label")}
      </label>
      <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)]">
        {t("detail")}
      </p>
      <select
        id="interface-language"
        className="ds-input mt-3 w-full"
        value={locale}
        disabled={pending}
        onChange={(e) => {
          setError(false);
          try {
            const value = parseLocale(e.target.value);
            document.cookie = `wortschatz_locale=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
            if (
              !document.cookie
                .split("; ")
                .includes(`wortschatz_locale=${value}`)
            )
              throw new Error("storage");
            startTransition(() => router.refresh());
          } catch {
            setError(true);
          }
        }}
      >
        {locales.map((value) => (
          <option key={value} value={value}>
            {localeNames[value]}
          </option>
        ))}
      </select>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-[var(--ds-red)]">
          {t("saveError")}
        </p>
      ) : null}
    </Card>
  );
}
