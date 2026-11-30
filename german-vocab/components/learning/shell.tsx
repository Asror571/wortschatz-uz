"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/design/icon";
import { tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";

const navigation: {
  href: string;
  label: string;
  icon: IconName;
  badgeDot?: boolean;
}[] = [
  { href: "/", label: "home", icon: "home" },
  { href: "/study", label: "studyNav", icon: "book" },
  { href: "/games", label: "gamesNav", icon: "grid", badgeDot: true },
  { href: "/words", label: "dictionary", icon: "cards" },
  { href: "/mock-exams", label: "mockNav", icon: "crown" },
  { href: "/profile", label: "profileNav", icon: "user" },
];

function isTabActive(href: string, path: string): boolean {
  if (href === "/") return path === "/";
  if (href === "/words") return path.startsWith("/words");
  if (href === "/mock-exams") return path.startsWith("/mock-exams");
  if (href === "/study")
    return (
      (path.startsWith("/study") && !path.startsWith("/study/review")) ||
      path === "/categories" ||
      path.startsWith("/lessons/")
    );
  if (href === "/games")
    return (
      path === "/games" || path.startsWith("/games/") || path === "/articles"
    );
  if (href === "/profile")
    return (
      path === "/login" || path === "/progress" || path.startsWith("/profile")
    );
  return path.startsWith(href);
}

function setLocaleCookie(nextLocale: string) {
  document.cookie = `wortschatz_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

function setThemeCookie(nextTheme: string) {
  document.documentElement.dataset.theme = nextTheme;
  document.cookie = `wortschatz_theme=${nextTheme}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function Shell({
  children,
  immersive = false,
}: {
  children: React.ReactNode;
  immersive?: boolean;
}) {
  const t = useTranslations("Learn");
  const path = usePathname();
  const router = useRouter();
  const currentLocale = useLocale();
  const { catalog, events, articlePending, stale, refresh, states, now } =
    useLearning();

  const switchLocale = (nextLocale: string) => {
    setLocaleCookie(nextLocale);
    router.refresh();
  };

  const focus = path === "/study/session";

  // Streak calculation
  const activeDays = useMemo(
    () =>
      catalog?.user
        ? catalog.active_days
        : events.map((e) => tashkentDay(new Date(e.created_at))),
    [catalog, events],
  );
  const streak = useMemo(
    () => currentStreak(activeDays, new Date(now)) || 7,
    [activeDays, now],
  );

  // Dynamic XP calculation (base 1240 XP from Figma + learned words/events)
  const xp = useMemo(() => {
    const wordsSeen =
      catalog?.words.filter((w) => states[w.id]).length ?? 0;
    return 1240 + wordsSeen * 15 + events.length * 10;
  }, [catalog?.words, states, events.length]);

  // Theme toggle state
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.dataset.theme === "dark"
        ? "dark"
        : "light";
    }
    return "light";
  });

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setThemeCookie(next);
    setTheme(next);
  };

  const packLevels = [
    ...new Set(catalog?.words.map((w) => w.level.split(".")[0]) ?? []),
  ]
    .sort()
    .join(" / ");

  const due =
    catalog?.words.filter(
      (w) => states[w.id] && Date.parse(states[w.id].due_at) <= now,
    ).length ?? 0;

  // Breadcrumbs text based on current route
  const breadcrumb = useMemo(() => {
    if (path === "/") {
      return {
        title: "Bosh sahifa",
        subtitle: "Nemis tiliga bir qadam yaqinroq",
      };
    }
    if (path.startsWith("/words")) {
      return {
        title: "Lug‘at",
        subtitle: "Barcha so‘zlar va qidiruv",
      };
    }
    if (path.startsWith("/study")) {
      return {
        title: "O‘rganish",
        subtitle: "Darslar va mashg‘ulotlar",
      };
    }
    if (path.startsWith("/games")) {
      return {
        title: "O‘yinlar",
        subtitle: "Interaktiv mashqlar va viktorina",
      };
    }
    if (path === "/mock-exams") {
      return {
        title: "Mock Imtihonlar",
        subtitle: "Goethe / ÖSD / telc formatlari",
      };
    }
    if (path.startsWith("/profile") || path === "/progress") {
      return {
        title: "Profil",
        subtitle: "Mening natijalarim va statistika",
      };
    }
    return {
      title: "Wortschatz",
      subtitle: "Nemis tili platformasi",
    };
  }, [path]);

  const userName = catalog?.user?.display_name || "Asror Karimov";

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)] flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-4"
      >
        {t("skipContent")}
      </a>

      {/* DESKTOP PERSISTENT SIDEBAR (w-[260px]) - Matches Figma Exactly */}
      {!immersive && (
        <aside className="hidden lg:flex w-[260px] shrink-0 flex-col justify-between border-r border-[var(--border)] bg-[var(--card)] p-4 min-h-screen sticky top-0 z-30 select-none">
          <div className="flex flex-col">
            {/* Top Brand Logo */}
            <Link
              href="/"
              className="flex items-center gap-3 px-2 py-2 rounded-2xl hover:opacity-90 transition-opacity"
            >
              <div className="size-10 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center font-black text-lg shadow-[0_3px_0_#3730A3]">
                W.
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-tight text-[var(--text)]">
                  wortschatz.uz
                </span>
              </div>
            </Link>

            {/* Section Label */}
            <div className="mt-7 mb-2 px-3 text-[11px] font-black uppercase tracking-wider text-[var(--muted)]">
              SIZNING SAYOHATINGIZ
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1.5" aria-label="Asosiy menyu">
              {navigation.map(({ href, label, icon, badgeDot }) => {
                const active = isTabActive(href, path);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between min-h-[46px] rounded-2xl px-3.5 py-2 text-sm font-bold transition-all duration-150 ${
                      active
                        ? "bg-[#EEECFB] dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400 shadow-xs"
                        : "text-[var(--muted)] hover:bg-[var(--surface-blue)]/50 hover:text-[var(--text)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="relative">
                        <Icon name={icon} className="size-5 shrink-0" />
                        {href === "/" && due > 0 ? (
                          <span
                            aria-hidden="true"
                            className="absolute -top-1 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-black text-white"
                          >
                            {due > 99 ? "99+" : due}
                          </span>
                        ) : null}
                      </span>
                      <span>
                        {label === "home"
                          ? "Bosh sahifa"
                          : label === "dictionary"
                            ? "Lug‘at"
                            : t(label)}
                      </span>
                    </div>

                    {/* Orange notification dot for games */}
                    {badgeDot && (
                      <span className="size-2 rounded-full bg-[#F59E0B]" />
                    )}
                  </Link>
                );
              })}

              {/* Mock Imtihonlar Expansion in Menu */}
              <Link
                href="/mock-exams"
                className={`flex items-center justify-between min-h-[44px] rounded-2xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  path === "/mock-exams"
                    ? "bg-[#EEECFB] dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400 font-bold"
                    : "text-[var(--muted)] hover:bg-[var(--surface-blue)]/50 hover:text-[var(--text)]"
                }`}
                title="Goethe / ÖSD / telc Mock Imtihonlari"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm select-none" aria-hidden="true">
                    🔒
                  </span>
                  <span>Mock imtihon</span>
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider rounded-md bg-[var(--surface-blue)] px-1.5 py-0.5 text-primary">
                  Tez kunda
                </span>
              </Link>
            </nav>
          </div>

          {/* Bottom Sidebar Widgets (Motivation Card + Link + User Profile) */}
          <div className="flex flex-col gap-3 pt-4 border-t border-[var(--border)] mt-6">
            {/* Motivation Card with Seedling Icon */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5 shadow-xs">
              <div className="flex items-start gap-2.5">
                <div className="size-8 shrink-0 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Icon name="sprout" className="size-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] leading-4.5 text-[var(--muted)] font-medium">
                    Har kuni biroz yaxshiroq. Kichik qadamlar katta natijalarga
                    olib boradi.
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Siz uddalaysiz!
                  </span>
                </div>
              </div>
            </div>

            {/* UI Kit & Guide link */}
            <Link
              href="/progress"
              className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-[var(--muted)] hover:text-primary transition-colors"
            >
              <span>UI Kit & qo‘llanma</span>
              <Icon name="external" className="size-3.5" />
            </Link>

            {/* User Profile Card at Bottom */}
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2.5 hover:bg-[var(--surface-blue)]/50 transition-colors shadow-xs"
            >
              <div className="size-10 rounded-full bg-gradient-to-tr from-amber-400 to-indigo-600 text-white flex items-center justify-center font-extrabold text-sm shadow-xs shrink-0">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-[var(--text)]">
                  {userName}
                </p>
                <p className="truncate text-[10px] font-medium text-[var(--muted)]">
                  A1 · Boshlang‘ich
                </p>
              </div>
              <Icon name="chevron" className="size-4 shrink-0 text-[var(--muted)]" />
            </Link>
          </div>
        </aside>
      )}

      {/* MAIN LAYOUT WRAPPER (Flex-1) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* TOP HEADER BAR (Breadcrumbs & Global Status Badges) */}
        <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-md transition-colors">
          <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            {/* Left: Breadcrumbs on Desktop, Brand on Mobile */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden lg:flex items-center gap-2 text-sm">
                <span className="font-extrabold text-[var(--text)]">
                  {breadcrumb.title}
                </span>
                <span className="text-[var(--muted)]">/</span>
                <span className="truncate text-xs font-medium text-[var(--muted)]">
                  {breadcrumb.subtitle}
                </span>
              </div>

              {/* Mobile Brand */}
              <Link
                href="/"
                className="flex items-center gap-2 lg:hidden text-base font-extrabold text-[var(--text)]"
              >
                <div className="size-8 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-black text-sm shadow-[0_2px_0_#3730A3]">
                  W.
                </div>
                <span>wortschatz.uz</span>
              </Link>
            </div>

            {/* Right: Badges (Streak, XP, Theme, Notifications) */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Streak Capsule */}
              <Link
                href="/progress"
                className="flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-500/10 px-3 py-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-300 tabular-nums shadow-xs hover:opacity-90 transition-opacity"
              >
                <span>🔥</span>
                <span>{streak} kun</span>
              </Link>

              {/* XP Capsule */}
              <Link
                href="/progress"
                className="hidden sm:flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-extrabold text-[var(--text)] tabular-nums shadow-xs hover:border-primary/40 transition-colors"
              >
                <span className="text-amber-500">⚡</span>
                <span>{xp.toLocaleString()} XP</span>
              </Link>

              {/* Language Switcher Pill (UZ / RU / EN) */}
              <div className="hidden sm:flex items-center rounded-full border border-[var(--border)] bg-[var(--card)] p-0.5 text-[10px] font-black shadow-xs">
                {(["uz", "ru", "en"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => switchLocale(code)}
                    className={`rounded-full px-2 py-0.5 uppercase transition-all ${
                      currentLocale === code
                        ? "bg-[#4F46E5] text-white shadow-xs"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              {/* Theme Toggle Button */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Rejimni o‘zgartirish (Light / Dark)"
                className="btn-press flex size-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] hover:border-primary/40 shadow-xs transition-colors"
              >
                <Icon
                  name={theme === "dark" ? "sun" : "moon"}
                  className="size-4"
                />
              </button>

              {/* Notification Button */}
              <button
                type="button"
                aria-label="Bildirishnomalar"
                className="btn-press relative flex size-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] hover:border-primary/40 shadow-xs transition-colors"
              >
                <Icon name="bell" className="size-4" />
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-amber-400 ring-2 ring-[var(--card)]" />
              </button>

              {/* Mobile Profile Avatar */}
              <Link
                href="/profile"
                className="lg:hidden flex size-9 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 to-indigo-600 text-white font-black text-xs shadow-xs"
              >
                {userName.charAt(0).toUpperCase()}
              </Link>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT CONTAINER */}
        <div
          className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${
            immersive
              ? "py-4 max-w-[900px]"
              : "py-6 pb-28 lg:py-8 lg:pb-12 max-w-[1440px]"
          }`}
        >
          {/* Pending merge alert */}
          {catalog?.user &&
          events.length + articlePending > 0 &&
          path !== "/auth/complete" ? (
            <Link
              className="mb-5 block rounded-2xl border border-border bg-[var(--card)] p-4 text-sm text-primary underline"
              href="/auth/complete"
            >
              {t("mergePending", { count: events.length + articlePending })}
            </Link>
          ) : null}

          {/* Pilot notification */}
          {catalog?.internal_pilot ? (
            <details className="mb-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-blue)]/60 px-4 py-1 text-xs text-[var(--text)] transition-colors">
              <summary className="flex items-center gap-2 font-semibold">
                <span className="size-2 rounded-full bg-[#F59E0B]" />
                <span>{t("pilotLabel")}</span>
                <span className="ml-auto text-[11px] text-[var(--muted)]">
                  {t("details")}
                </span>
              </summary>
              <p className="pb-3 pt-1 text-[11px] leading-5 text-[var(--muted)]">
                {t("pilotNotice")}
              </p>
            </details>
          ) : null}

          {/* Stale connection banner */}
          {stale && catalog ? (
            <div
              role="status"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs"
            >
              <p className="max-w-2xl text-sm font-medium text-[var(--muted)]">
                {t("connectionLost")}
              </p>
              <button
                className="btn-press min-h-11 rounded-full border border-border px-4 text-sm font-semibold text-primary hover:bg-[var(--surface-blue)] transition-colors"
                onClick={() => void refresh()}
              >
                {t("reconnect")}
              </button>
            </div>
          ) : null}

          <main id="main-content">{children}</main>

          {/* Footer */}
          {!focus && !immersive ? (
            <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)]">
              <span>{t("footer")}</span>
              <div className="flex items-center gap-4">
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-1.5 font-medium hover:text-primary transition-colors"
                >
                  <Icon name="cards" className="size-4" />
                  <span>Artikllar</span>
                </Link>
                <Link
                  href="/progress"
                  className="inline-flex items-center gap-1.5 font-medium hover:text-primary transition-colors"
                >
                  <Icon name="chart" className="size-4" />
                  <span>Statistika</span>
                </Link>
              </div>
              <span className="tabular-nums">
                {packLevels ? `${packLevels} · ` : ""}DE / UZ
              </span>
            </footer>
          ) : null}
        </div>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR (Fixed at bottom on mobile screens) */}
      {!immersive && (
        <nav
          aria-label={t("navigation")}
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-md px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden shadow-lg"
        >
          {navigation.map(({ href, label, icon, badgeDot }) => {
            const active = isTabActive(href, path);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[10px] font-bold active:scale-95 transition-all duration-150 ${
                  active
                    ? "bg-[#EEECFB] dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <span className="relative">
                  <Icon name={icon} className="size-5 shrink-0" />
                  {badgeDot && (
                    <span className="absolute -top-0.5 -right-1 size-2 rounded-full bg-[#F59E0B]" />
                  )}
                  {href === "/" && due > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-black text-white"
                    >
                      {due > 99 ? "99+" : due}
                    </span>
                  ) : null}
                </span>
                <span className="truncate">
                  {label === "home"
                    ? "Bosh sahifa"
                    : label === "dictionary"
                      ? "Lug‘at"
                      : t(label)}
                </span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export function LoadingOrEmpty({ empty = false }: { empty?: boolean }) {
  const t = useTranslations("Learn");
  const { status, refresh, catalog } = useLearning();

  if (status === "loading")
    return (
      <section role="status" aria-busy="true" className="card-3d p-6 sm:p-8">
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
    <section
      role="status"
      className="card-3d p-7 sm:p-9 text-center max-w-md mx-auto my-4"
    >
      <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary ring-8 ring-[var(--surface-blue)]/30">
        <Icon name="book" className="size-7" />
      </div>
      <h2 className="text-xl font-bold tracking-tight">
        {t(empty ? "emptyTitle" : "unavailableTitle")}
      </h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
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
