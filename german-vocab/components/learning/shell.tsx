"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { Button } from "@/components/ui/button";
import { activeTab } from "@/lib/navigation/tabs";
import { Icon, type IconName } from "@/components/design/icon";
const navigation: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "home", icon: "home" },
  { href: "/study", label: "studyNav", icon: "cards" },
  { href: "/games", label: "gamesNav", icon: "grid" },
  { href: "/speak", label: "speakNav", icon: "chat" },
  { href: "/profile", label: "profileNav", icon: "user" },
];
export function Shell({
  children,
  immersive = false,
}: {
  children: React.ReactNode;
  immersive?: boolean;
}) {
  const t = useTranslations("Learn");
  const path = usePathname();
  const { catalog, events, articlePending, stale, refresh, states, now } =
    useLearning();
  const focus = path === "/study/session";
  const packLevels = [
    ...new Set(catalog?.words.map((w) => w.level.split(".")[0]) ?? []),
  ]
    .sort()
    .join(" / ");
  const active = activeTab(path);
  const due =
    catalog?.words.filter(
      (w) => states[w.id] && Date.parse(states[w.id].due_at) <= now,
    ).length ?? 0;
  function links(mobile: boolean) {
    return navigation.map(({ href, label, icon }) => (
      <Link
        key={href}
        href={href}
        aria-current={active === href ? "page" : undefined}
        className={
          mobile
            ? `flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-semibold active:scale-95 transition-all duration-150 ${active === href ? "bg-[var(--surface-blue)] text-primary" : "text-[var(--ds-muted)] hover:text-[var(--ds-ink)]"}`
            : `flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-all duration-150 ${active === href ? "bg-[var(--ds-pale)] text-primary shadow-xs" : "text-[var(--ds-muted)] hover:bg-[var(--ds-pale)]/60 hover:text-[var(--ds-ink)]"}`
        }
      >
        <span className="relative">
          <Icon name={icon} className={mobile ? "size-5" : "size-4"} />
          {href === "/" && due > 0 ? (
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold tabular-nums text-white ring-2 ring-[var(--ds-surface)]"
            >
              {due > 99 ? "99+" : due}
            </span>
          ) : null}
        </span>
        <span className="truncate">
          {t(label)}
          {href === "/" && due > 0 ? (
            <span className="sr-only">{t("reviewBadge", { count: due })}</span>
          ) : null}
        </span>
      </Link>
    ));
  }
  return (
    <div className="app-sky min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-4"
      >
        {t("skipContent")}
      </a>
      <header className="wisdom-header">
        <div
          className={`mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 ${immersive ? "min-h-16" : "min-h-18"}`}
        >
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-[var(--ds-ink)] sm:text-xl"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--ds-pale)] text-primary">
              <Icon name="book" className="size-6" />
            </span>
            {t("name")}
          </Link>
          {!immersive ? (
            <nav
              aria-label={t("navigation")}
              className="hidden items-center gap-1 rounded-full border border-transparent bg-[var(--ds-bg)] p-1 lg:flex"
            >
              {links(false)}
              <div
                className="flex items-center gap-1.5 rounded-full border border-dashed border-[var(--border)] px-3 py-1.5 text-xs font-bold text-[var(--ds-muted)] opacity-85 cursor-not-allowed select-none"
                title="Goethe / ÖSD / telc Mock Imtihonlari — Tez kunda"
              >
                <span className="text-xs" aria-hidden="true">🔒</span>
                <span>Mock imtihon</span>
              </div>
            </nav>
          ) : (
            <span className="hidden text-sm font-medium text-[var(--ds-muted)] sm:block">
              {t("studyNav")}
            </span>
          )}
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full border border-border px-3 py-2 text-xs font-semibold text-[var(--ds-muted)] sm:inline">
              {packLevels || "DE / UZ"}
            </span>
            <Link
              href="/profile"
              aria-label={catalog?.user ? t("account") : t("login")}
              className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-[var(--ds-surface)] px-3 text-sm font-semibold text-[var(--ds-ink)] sm:px-5"
            >
              <Icon name="user" className="size-4" />
              <span className="hidden sm:inline">
                {catalog?.user ? t("account") : t("login")}
              </span>
            </Link>
          </div>
        </div>
      </header>
      <div
        className={`mx-auto px-4 sm:px-6 ${immersive ? "pt-4 pb-8" : "pt-5 pb-28 lg:pt-8 lg:pb-12"} ${focus ? "max-w-[820px]" : "max-w-[1280px]"}`}
      >
        {catalog?.user &&
        events.length + articlePending > 0 &&
        path !== "/auth/complete" ? (
          <Link
            className="mb-5 block rounded-2xl border border-border bg-white p-4 text-sm text-primary underline"
            href="/auth/complete"
          >
            {t("mergePending", { count: events.length + articlePending })}
          </Link>
        ) : null}
        {catalog?.internal_pilot ? (
          <details className="mb-5 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-pale)]/60 px-4 py-1 text-xs text-[var(--ds-ink)] transition-colors">
            <summary className="flex items-center gap-2 font-semibold">
              <span className="size-2 rounded-full bg-[var(--ds-accent)]" />
              <span>{t("pilotLabel")}</span>
              <span className="ml-auto text-[11px] text-[var(--ds-muted)]">{t("details")}</span>
            </summary>
            <p className="pb-3 pt-1 text-[11px] leading-5 text-[var(--ds-muted)]">{t("pilotNotice")}</p>
          </details>
        ) : null}
        {stale && catalog ? (
          <div
            role="status"
            className="surface mb-5 flex flex-wrap items-center justify-between gap-3 p-4 shadow-xs"
          >
            <p className="max-w-2xl text-sm font-medium text-[var(--ds-muted)]">{t("connectionLost")}</p>
            <button
              className="btn-press min-h-11 rounded-full border border-border px-4 text-sm font-semibold text-primary hover:bg-[var(--surface-blue)] transition-colors"
              onClick={() => void refresh()}
            >
              {t("reconnect")}
            </button>
          </div>
        ) : null}
        <main id="main-content">{children}</main>
        {!focus && !immersive ? (
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-[var(--ds-muted)]">
            <span>{t("footer")}</span>
            <Link href="/articles" className="inline-flex items-center gap-2 font-medium hover:text-primary transition-colors">
              <Icon name="cards" className="size-4" />
              {t("articles")}
            </Link>
            <span className="tabular-nums">{packLevels ? `${packLevels} · ` : ""}DE / UZ</span>
          </footer>
        ) : null}
      </div>
      {!immersive ? (
        <nav
          aria-label={t("navigation")}
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t border-border bg-[var(--ds-surface)]/95 backdrop-blur-md px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden shadow-lg"
        >
          {links(true)}
        </nav>
      ) : null}
    </div>
  );
}
export function LoadingOrEmpty({ empty = false }: { empty?: boolean }) {
  const t = useTranslations("Learn");
  const { status, refresh, catalog } = useLearning();
  if (status === "loading")
    return (
      <section role="status" aria-busy="true" className="surface p-6 sm:p-8">
        <h2 className="sr-only">{t("loading")}</h2>
        <p className="sr-only">{t("loadingDetail")}</p>
        <div aria-hidden="true" className="space-y-4">
          <div className="skeleton-shimmer h-4 w-1/4 rounded-full" />
          <div className="skeleton-shimmer h-9 w-3/5 rounded-2xl" />
          <div className="skeleton-shimmer h-36 rounded-2xl" />
          <div className="flex gap-3">
            <div className="skeleton-shimmer h-12 flex-1 rounded-2xl" />
            <div className="skeleton-shimmer h-12 w-32 rounded-2xl" />
          </div>
        </div>
      </section>
    );
  return (
    <section role="status" className="surface p-7 sm:p-9 text-center max-w-md mx-auto my-4">
      <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary ring-8 ring-[var(--surface-blue)]/30">
        <Icon name="book" className="size-7" />
      </div>
      <h2 className="text-xl font-bold tracking-tight">
        {t(empty ? "emptyTitle" : "unavailableTitle")}
      </h2>
      <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)]">
        {t(
          empty
            ? catalog?.user
              ? "emptyAccountDetail"
              : "emptyGuestDetail"
            : "unavailableDetail",
        )}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {empty && !catalog?.user ? (
          <Link className="primary-link btn-press" href="/login">
            {t("login")}
          </Link>
        ) : null}
        {status === "unavailable" || empty ? (
          <Button className="btn-press" onClick={() => void refresh()}>
            {t("retry")}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
