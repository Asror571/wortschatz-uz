"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { useLearning } from "./provider";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/design/icon";
import { BrandLogo, BrandMark } from "@/components/design/brand";
import { CommandPalette, PageTransition } from "@/components/lummeo";
import { tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";
import { XP_RULES } from "@/lib/xp/config";
import { isBillingEnabled } from "@/lib/billing/entitlements";

const navigation: {
  href: string;
  label: string;
  uzLabel: string;
  icon: IconName;
  badgeDot?: boolean;
}[] = [
  { href: "/", label: "home", uzLabel: "Asosiy", icon: "home" },
  { href: "/words", label: "dictionary", uzLabel: "So‘zlarim", icon: "cards" },
  { href: "/search", label: "search", uzLabel: "Qidirish", icon: "search" },
  { href: "/roadmap", label: "roadmap", uzLabel: "Yo‘l xaritasi", icon: "book" },
  { href: "/profile", label: "profileNav", uzLabel: "Profil", icon: "user" },
];

const desktopExtraNavigation: {
  href: string;
  label: string;
  icon: IconName;
  badgeDot?: boolean;
}[] = [
  { href: "/games", label: "O‘yinlar", icon: "grid", badgeDot: true },
  { href: "/tests", label: "Daraja testlari", icon: "check" },
  { href: "/stats", label: "Statistika", icon: "chart" },
  { href: "/settings", label: "Sozlamalar", icon: "settings" },
];

function isTabActive(href: string, path: string): boolean {
  if (href === "/") return path === "/";
  if (href === "/words")
    return path.startsWith("/words") || path.startsWith("/vocabulary");
  if (href === "/search")
    return path.startsWith("/search") || path.startsWith("/de/");
  if (href === "/roadmap")
    return (
      path.startsWith("/roadmap") ||
      path.startsWith("/lesson") ||
      path.startsWith("/study") ||
      path.startsWith("/a0")
    );
  if (href === "/games")
    return (
      path === "/games" || path.startsWith("/games/") || path === "/articles"
    );
  if (href === "/tests")
    return path.startsWith("/tests") || path.startsWith("/mock-exams");
  if (href === "/stats")
    return path.startsWith("/stats") || path === "/progress";
  if (href === "/settings")
    return path.startsWith("/settings") || path === "/profile/settings";
  if (href === "/profile")
    return path === "/login" || path === "/profile";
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
    () => currentStreak(activeDays, new Date(now)),
    [activeDays, now],
  );

  const xpQuery = useQuery<{ totalXp: number }>({
    queryKey: ["xp-summary", catalog?.user?.id ?? "guest"],
    enabled: Boolean(catalog?.user),
    queryFn: async ({ signal }) => {
      const r = await fetch("/api/xp", { signal });
      if (!r.ok) return { totalXp: 0 };
      return r.json();
    },
    staleTime: 20_000,
  });

  const xp = useMemo(() => {
    if (catalog?.user && typeof xpQuery.data?.totalXp === "number") {
      return xpQuery.data.totalXp;
    }
    const learnedCount =
      catalog?.words.filter((w) => {
        const st = states[w.id];
        return Boolean(
          st && (st.mastered || st.box > 1 || st.correct_streak > 0),
        );
      }).length ?? 0;
    return (
      learnedCount * XP_RULES.NEW_WORD + events.length * XP_RULES.REVIEW_CORRECT
    );
  }, [
    catalog?.user,
    catalog?.words,
    states,
    events.length,
    xpQuery.data?.totalXp,
  ]);

  // Theme toggle state (light / dark / system) + Command Palette (Cmd/Ctrl+K)
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
    if (typeof document !== "undefined") {
      const t = document.documentElement.dataset.theme;
      if (t === "dark" || t === "system") return t;
    }
    return "light";
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
      title: "Lummeo",
      subtitle: "Nemis tili platformasi",
    };
  }, [path]);

  const userName = catalog?.user?.display_name || "Mehmon";

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)] flex flex-col md:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-4"
      >
        {t("skipContent")}
      </a>

      {/* TABLET COLLAPSED (w-[76px]) & DESKTOP FULL SIDEBAR (w-[256px]) */}
      {!immersive && (
        <aside className="hidden md:flex md:w-[76px] lg:w-[256px] shrink-0 flex-col justify-between border-r border-[var(--line)] bg-[var(--card)] md:px-3 lg:px-5 py-6 lg:py-8 min-h-screen sticky top-0 z-30 select-none transition-[width]">
          <div className="flex flex-col">
            {/* Top Brand Logo */}
            <Link
              href="/"
              aria-label="Lummeo"
              className="flex items-center justify-center lg:justify-start lg:px-2 hover:opacity-90 transition-opacity"
            >
              <span className="lg:hidden">
                <BrandMark className="h-9 w-9" />
              </span>
              <span className="hidden lg:inline-flex">
                <BrandLogo />
              </span>
            </Link>

            {/* Section Label */}
            <div className="hidden lg:block mt-7 mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
              ASOSIY BO‘LIMLAR
            </div>

            {/* Primary Navigation Links */}
            <nav className="mt-6 lg:mt-0 space-y-1.5" aria-label="Asosiy menyu">
              {navigation.map(({ href, uzLabel, icon, badgeDot }) => {
                const active = isTabActive(href, path);
                const text = uzLabel;
                return (
                  <Link
                    key={href}
                    href={href}
                    title={text}
                    aria-label={text}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-center lg:justify-between min-h-[44px] rounded-2xl px-2 lg:px-3.5 py-2 text-sm font-bold transition-all duration-150 ${
                      active
                        ? "bg-[var(--indigo-soft)] text-[var(--indigo)]"
                        : "text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]"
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
                      <span className="hidden lg:inline">{text}</span>
                    </div>

                    {badgeDot && (
                      <span className="hidden lg:inline-block size-2 rounded-full bg-[#F59E0B]" />
                    )}
                  </Link>
                );
              })}

              <div className="hidden lg:block pt-4 pb-1 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                MASHQLAR VA HISOB
              </div>

              {desktopExtraNavigation.map(({ href, label: text, icon, badgeDot }) => {
                const active = isTabActive(href, path);
                return (
                  <Link
                    key={href}
                    href={href}
                    title={text}
                    aria-label={text}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-center lg:justify-between min-h-[44px] rounded-2xl px-2 lg:px-3.5 py-2 text-sm font-bold transition-all duration-150 ${
                      active
                        ? "bg-[var(--indigo-soft)] text-[var(--indigo)]"
                        : "text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon name={icon} className="size-5 shrink-0" />
                      <span className="hidden lg:inline">{text}</span>
                    </div>
                    {badgeDot && (
                      <span className="hidden lg:inline-block size-2 rounded-full bg-[#F59E0B]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Widgets (Motivation Card + UI Kit Link + User Profile) */}
          <div className="flex flex-col gap-3 pt-4 mt-6">
            {/* Motivation Card */}
            <div className="hidden lg:block rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
              <p className="text-xs font-extrabold text-[var(--text)]">
                Har kuni biroz yaxshiroq.
              </p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                Kichik qadamlar katta natijalarga olib boradi.
              </p>
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-[var(--indigo)]">
                <span className="size-1.5 rounded-full bg-[#F59E0B]" />
                Siz uddalaysiz!
              </p>
            </div>

            <Link
              href="/a0"
              title="0 dan boshlash (A0 → A1)"
              aria-label="0 dan boshlash (A0 → A1)"
              className="flex min-h-11 items-center justify-center lg:justify-between rounded-xl px-2.5 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] hover:text-[var(--indigo)] transition-colors"
            >
              <span className="hidden lg:inline">0 dan boshlash (A0)</span>
              <Icon name="book" className="size-4 lg:hidden" />
              <Icon name="arrow" className="hidden lg:block size-3.5" />
            </Link>

            <Link
              href="/hoeren"
              title="Hören (A1–C2)"
              aria-label="Hören (A1–C2)"
              className="flex min-h-11 items-center justify-center lg:justify-between rounded-xl px-2.5 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] hover:text-[var(--indigo)] transition-colors"
            >
              <span className="hidden lg:inline">Hören (A1–C2)</span>
              <Icon name="sound" className="size-4 lg:hidden" />
              <Icon name="arrow" className="hidden lg:block size-3.5" />
            </Link>

            <Link
              href="/ai-translate"
              title="AI tarjimon (DE ↔ UZ)"
              aria-label="AI tarjimon (DE ↔ UZ)"
              className="flex min-h-11 items-center justify-center lg:justify-between rounded-xl px-2.5 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] hover:text-[var(--indigo)] transition-colors"
            >
              <span className="hidden lg:inline">AI tarjimon</span>
              <Icon name="spark" className="size-4 lg:hidden" />
              <Icon name="arrow" className="hidden lg:block size-3.5" />
            </Link>

            <Link
              href="/top-words"
              title="Top 3000 nemis so‘zi"
              aria-label="Top 3000 nemis so‘zi"
              className="flex min-h-11 items-center justify-center lg:justify-between rounded-xl px-2.5 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] hover:text-[var(--indigo)] transition-colors"
            >
              <span className="hidden lg:inline">Top 3000 so‘z</span>
              <Icon name="spark" className="size-4 lg:hidden" />
              <Icon name="arrow" className="hidden lg:block size-3.5" />
            </Link>

            <Link
              href="/roadmap"
              title="Roadmap va So‘rov"
              aria-label="Roadmap va So‘rov"
              className="flex min-h-11 items-center justify-center lg:justify-between rounded-xl px-2.5 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] hover:text-[var(--indigo)] transition-colors"
            >
              <span className="hidden lg:inline">Roadmap &amp; So‘rov</span>
              <Icon name="grid" className="size-4 lg:hidden" />
              <Icon name="arrow" className="hidden lg:block size-3.5" />
            </Link>

            {isBillingEnabled() && (
              <Link
                href="/premium"
                title="Lummeo Premium"
                aria-label="Lummeo Premium"
                className="flex min-h-11 items-center justify-center lg:justify-between rounded-xl bg-[#FEF3C7]/70 px-2.5 py-2 text-xs font-extrabold text-[#92400E] hover:bg-[#FEF3C7] transition-colors"
              >
                <span className="hidden lg:inline">⚡ Lummeo Premium</span>
                <span className="lg:hidden">⚡</span>
                <Icon name="arrow" className="hidden lg:block size-3.5" />
              </Link>
            )}

            <Link
              href="/tests"
              title="Daraja testlari (A1–B2)"
              aria-label="Daraja testlari (A1–B2)"
              className="flex min-h-11 items-center justify-center lg:justify-between rounded-xl px-2.5 py-2 text-xs font-bold text-[var(--indigo)] hover:bg-[var(--indigo-soft)] transition-colors"
            >
              <span className="hidden lg:inline">Daraja testlari</span>
              <Icon name="check" className="size-4 lg:hidden" />
              <Icon name="arrow" className="hidden lg:block size-3.5" />
            </Link>

            {/* User Profile Card at Bottom */}
            <Link
              href="/profile"
              title={userName}
              className="flex min-h-11 items-center justify-center lg:justify-start gap-2.5 border-t border-[var(--line)] pt-3 hover:opacity-85 transition-opacity"
            >
              <div className="size-10 rounded-full bg-[#4338CA] text-white flex items-center justify-center text-sm font-black shrink-0">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:block min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[var(--text)]">
                  {userName}
                </p>
                <p className="truncate text-xs text-[var(--muted)]">
                  A1 · Boshlang‘ich
                </p>
              </div>
              <Icon
                name="chevron"
                className="hidden lg:block size-4 shrink-0 text-[var(--muted)]"
              />
            </Link>
          </div>
        </aside>
      )}

      {/* MAIN LAYOUT WRAPPER (Flex-1) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* TOP HEADER BAR (Breadcrumbs & Global Status Badges) */}
        <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-md transition-colors">
          <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
            {/* Left: Breadcrumbs on Tablet/Desktop, Brand on Mobile */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden md:flex items-center gap-2 text-sm">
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
                className="flex items-center md:hidden hover:opacity-90 transition-opacity"
              >
                <BrandLogo compact />
              </Link>
            </div>

            {/* Right: Command Palette, Badges (Streak, XP, Theme) */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Cmd/Ctrl+K Command Palette Trigger */}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Tezkor qidiruv (Ctrl+K)"
                className="hidden md:inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-3.5 text-xs font-semibold text-[var(--muted)] hover:border-[#4F46E5] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                <Icon name="search" className="size-4" />
                <span>Qidirish...</span>
                <kbd className="rounded-md bg-[var(--soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  ⌘K
                </kbd>
              </button>

              {/* Streak Capsule */}
              <Link
                href="/progress"
                className="flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--amber-soft)] px-3 py-1.5 text-xs font-bold text-[var(--amber-text)] tabular-nums hover:opacity-90 transition-opacity"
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
              <div className="hidden sm:flex items-center gap-0.5 rounded-full border border-[var(--line)] bg-[var(--card)] p-1 text-xs font-bold">
                {(["uz", "ru", "en"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => switchLocale(code)}
                    className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-2.5 uppercase leading-none transition-colors ${
                      currentLocale === code
                        ? "bg-[#4338CA] text-white"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              {/* Theme Toggle Button (44x44px) */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Rejimni o‘zgartirish (Light / Dark)"
                className="btn-press flex size-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[#4338CA] transition-colors"
              >
                <Icon
                  name={theme === "dark" ? "sun" : "moon"}
                  className="size-5"
                />
              </button>

              {/* Mobile Profile Avatar (44x44px) */}
              <Link
                href="/profile"
                aria-label={userName}
                className="lg:hidden flex size-11 items-center justify-center rounded-full bg-[#4338CA] text-white font-black text-sm shadow-xs"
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
              : "py-6 pb-28 md:py-8 md:pb-12 max-w-[1440px]"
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

          <main id="main-content">
            <PageTransition>{children}</PageTransition>
          </main>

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

      {/* MOBILE FLOATING BOTTOM TAB BAR (Phones < 768px) */}
      {!immersive && (
        <nav
          aria-label={t("navigation")}
          className="fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 grid grid-cols-5 gap-1 rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-glass)] backdrop-blur-lg p-1.5 md:hidden shadow-[var(--lm-shadow-floating)]"
        >
          {navigation.map(({ href, uzLabel, icon, badgeDot }) => {
            const active = isTabActive(href, path);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-[18px] px-1 py-1.5 text-[11px] font-bold active:scale-95 transition-all duration-150 ${
                  active
                    ? "bg-[#4F46E5] text-white shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <span className="relative">
                  <Icon name={icon} className="size-5 shrink-0" />
                  {badgeDot && !active && (
                    <span className="absolute -top-0.5 -right-1 size-2 rounded-full bg-[#F59E0B]" />
                  )}
                  {href === "/" && due > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[10px] font-black text-[#17153B]"
                    >
                      {due > 99 ? "99+" : due}
                    </span>
                  ) : null}
                </span>
                <span className="truncate">{uzLabel}</span>
              </Link>
            );
          })}
        </nav>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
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
