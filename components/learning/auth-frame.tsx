import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Icon } from "@/components/design/icon";

export function AuthFrame({ children }: { children: ReactNode }) {
  const t = useTranslations("Auth");
  return (
    <div className="min-h-dvh bg-[var(--ds-bg)] text-[var(--ds-ink)] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      <a
        href="#auth-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[var(--ds-surface)] focus:p-4"
      >
        {t("skip")}
      </a>
      <aside className="relative overflow-hidden bg-[var(--ds-hero)] px-6 py-6 text-[var(--ds-onHero)] sm:px-10 lg:flex lg:min-h-dvh lg:flex-col lg:px-14 lg:py-10">
        <Link
          href="/"
          className="relative z-10 inline-flex min-h-11 items-center gap-3 text-xl font-bold tracking-tight"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--ds-accent)] text-[var(--ds-onAccent)]">
            <Icon name="book" className="size-6" />
          </span>
          {t("brand")}
        </Link>
        <div className="relative z-10 mx-auto hidden w-full max-w-lg py-16 lg:my-auto lg:block">
          <span className="rounded-full border border-white/25 px-3 py-2 text-xs font-semibold tracking-wide text-[var(--ds-onHero)]">
            {t("heroEyebrow")}
          </span>
          <h2 className="mt-8 max-w-md text-[clamp(2.5rem,3.5vw,3.5rem)] leading-[1.12] font-semibold tracking-tight">
            {t("heroTitle")}
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-[var(--ds-onHeroMuted)]">
            {t("heroDescription")}
          </p>
          <ul className="mt-9 grid gap-5">
            {(["featureRecall", "featureArticles", "featureSync"] as const).map(
              (key, i) => (
                <li
                  key={key}
                  className="flex items-center gap-3 text-sm text-[var(--ds-onHero)]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--ds-surface)]/10">
                    <Icon name={(["cards", "repeat", "user"] as const)[i]} />
                  </span>
                  {t(key)}
                </li>
              ),
            )}
          </ul>
          <div className="mt-12 rounded-2xl border border-white/15 bg-[var(--ds-surface)]/5 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--ds-onHero)]">
              <Icon name="clock" className="size-4" />
              {t("smallStepsLabel")}
            </div>
            <p className="mt-3 text-lg leading-7 font-medium">
              {t("smallStepsText")}
            </p>
          </div>
        </div>
        <p
          aria-hidden="true"
          className="pointer-events-none absolute -right-7 -bottom-12 hidden select-none text-[170px] font-bold tracking-tighter text-[var(--ds-onHero)]/[0.035] lg:block"
        >
          der die das
        </p>
        <p className="relative hidden text-xs text-[var(--ds-onHeroMuted)] lg:block">
          {t("heroFooter")}
        </p>
      </aside>
      <main
        id="auth-content"
        className="flex min-w-0 flex-col px-5 py-7 sm:px-10 lg:px-16 lg:py-10"
      >
        <Link
          href="/"
          className="mb-8 inline-flex min-h-11 self-start items-center gap-2 text-sm font-medium text-[var(--ds-muted)] hover:text-[var(--ds-ink)]"
        >
          <Icon name="home" className="size-4" />
          {t("backHome")}
        </Link>
        <div className="mx-auto w-full max-w-[440px] flex-1 content-center py-2 lg:py-10">
          {children}
        </div>
        <p className="mx-auto mt-10 max-w-[440px] text-center text-xs leading-6 text-[var(--ds-muted)]">
          {t("sameAccount")}
        </p>
      </main>
    </div>
  );
}

export function TelegramMark() {
  return (
    <svg
      aria-hidden="true"
      className="size-5 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M20.7 4.2 3.5 10.9c-1.2.5-1.2 1.2-.2 1.5l4.4 1.4 1.7 5.2c.2.6.4.7.8.7s.6-.2.8-.4l2.5-2.4 4.5 3.3c.8.5 1.4.2 1.6-.8l2.8-13.5c.3-1.3-.5-1.9-1.7-1.4ZM9.5 13.4l9.7-6.1c.4-.3.8-.1.5.2l-8 7.2-.3 3.6-1.9-4.9Z" />
    </svg>
  );
}
