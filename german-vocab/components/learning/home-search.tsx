"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/design/icon";
export function HomeSearch() {
  const router = useRouter();
  const t = useTranslations("Discovery");
  const [direction, setDirection] = useState("de");
  return (
    <form
      action="/words"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const query = new URLSearchParams({
          q: String(data.get("q") ?? ""),
          lang: direction,
        });
        router.push(`/words?${query}`);
      }}
      className="home-search mx-auto mt-6 flex max-w-[720px] items-center gap-1 rounded-full border border-white/60 bg-white p-1.5 sm:p-2"
      role="search"
    >
      <label htmlFor="home-word-search" className="sr-only">
        {t("search")}
      </label>
      <Icon
        name="search"
        className="ml-2 size-5 shrink-0 text-primary sm:ml-3"
      />
      <input
        id="home-word-search"
        type="search"
        name="q"
        placeholder={t(direction === "de" ? "placeholderDe" : "placeholderUz")}
        className="min-h-11 min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-offset-0 sm:text-base"
        maxLength={200}
      />
      <fieldset className="flex shrink-0 rounded-full bg-[var(--surface-blue)] p-0.5">
        <legend className="sr-only">{t("direction")}</legend>
        {["de", "uz"].map((lang) => (
          <label
            key={lang}
            className={`flex min-h-11 min-w-11 relative cursor-pointer items-center justify-center rounded-full px-2 text-xs font-bold ${direction === lang ? "bg-primary text-white" : "text-slate-600"}`}
          >
            <input
              type="radio"
              name="lang"
              value={lang}
              checked={direction === lang}
              onChange={() => setDirection(lang)}
              className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0"
            />
            <span className="pointer-events-none peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4">
              {lang.toUpperCase()}
            </span>
          </label>
        ))}
      </fieldset>
      <button
        type="submit"
        aria-label={t("submit")}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-white"
      >
        <Icon name="arrow" className="size-4" />
      </button>
    </form>
  );
}
