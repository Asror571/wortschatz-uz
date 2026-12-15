"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { useLearning } from "./provider";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/design/icon";
import { BrandLogo, BrandMark } from "@/components/design/brand";
import {
  CommandPalette,
  LummeoIcon,
  PageTransition,
} from "@/components/lummeo";
import { tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";
import { XP_RULES } from "@/lib/xp/config";
import { useThemeMode } from "@/lib/preferences/use-theme-mode";
import {
  getLocalSrsDueCount,
  loadRetentionSnapshot,
} from "@/lib/retention/streak-xp-srs";

const navigation: {
  href: string;
  label: string;
  uzLabel: string;
  icon: IconName;
  badgeDot?: boolean;
}[] = [
  { href: "/", label: "home", uzLabel: "Asosiy", icon: "home" },
  { href: "/search", label: "search", uzLabel: "Qidirish", icon: "search" },
  {
    href: "/roadmap",
    label: "roadmap",
    uzLabel: "Yo‘l xaritasi",
    icon: "book",
  },
  { href: "/words", label: "dictionary", uzLabel: "So‘zlarim", icon: "cards" },
  { href: "/profile", label: "profileNav", uzLabel: "Profil", icon: "user" },
];

const desktopExtraNavigation: {
  href: string;
  label: string;
  icon: IconName;
  badgeDot?: boolean;
}[] = [
  { href: "/video", label: "Video darslar", icon: "play" },
  { href: "/mock", label: "MOCK", icon: "target", badgeDot: true },
  { href: "/settings", label: "Sozlamalar", icon: "settings" },
];

const mobileNavigation: {
  href: string;
  uzLabel: string;
  icon: IconName;
  badgeDot?: boolean;
}[] = [
  { href: "/", uzLabel: "Asosiy", icon: "home" },
  { href: "/search", uzLabel: "Qidirish", icon: "search" },
  { href: "/roadmap", uzLabel: "Yo‘l xaritasi", icon: "book" },
  { href: "/words", uzLabel: "So‘zlarim", icon: "cards" },
  { href: "/mock", uzLabel: "MOCK", icon: "target", badgeDot: true },
];

function isTabActive(href: string, path: string): boolean {
  if (href === "/") return path === "/" || path === "/tg";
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
  if (href === "/video") return path.startsWith("/video");
  if (href === "/games")
    return (
      path === "/games" || path.startsWith("/games/") || path === "/articles"
    );
  if (href === "/mock")
    return path.startsWith("/mock") || path.startsWith("/tests");
  if (href === "/stats")
    return path.startsWith("/stats") || path === "/progress";
  if (href === "/settings")
    return path.startsWith("/settings") || path === "/profile/settings";
  if (href === "/profile") return path === "/login" || path === "/profile";
  return path.startsWith(href);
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
  const {
    catalog,
    status,
    events,
    articlePending,
    stale,
    refresh,
    states,
    now,
  } = useLearning();

  const focus = path === "/study/session";

  // Live local retention (Streak + XP + real SRS due count across A0, Roadmap, So‘zlarim)
  const [localRetention, setLocalRetention] = useState({
    streak: 0,
    totalXp: 0,
    srsDue: 0,
  });

  useEffect(() => {
    const syncLocal = () => {
      const snap = loadRetentionSnapshot();
      setLocalRetention({
        streak: snap.streak,
        totalXp: snap.totalXp,
        srsDue: getLocalSrsDueCount(),
      });
    };
    queueMicrotask(syncLocal);
    window.addEventListener("lummeo:retention-updated", syncLocal);
    window.addEventListener("lummeo:saved-words-updated", syncLocal);
    return () => {
      window.removeEventListener("lummeo:retention-updated", syncLocal);
      window.removeEventListener("lummeo:saved-words-updated", syncLocal);
    };
  }, []);

  // Streak calculation (combines server + live local activity)
  const activeDays = useMemo(
    () =>
      catalog?.user
        ? catalog.active_days
        : events.map((e) => tashkentDay(new Date(e.created_at))),
    [catalog, events],
  );
  const xpQuery = useQuery<{
    totalXp: number;
    streak?: { currentDays: number; longestDays: number; freezeCount: number };
  }>({
    queryKey: ["xp-summary", catalog?.user?.id ?? "guest"],
    enabled: Boolean(catalog?.user),
    queryFn: async ({ signal }) => {
      const r = await fetch("/api/xp", { signal });
      if (!r.ok) return { totalXp: 0 };
      return r.json();
    },
    staleTime: 20_000,
  });

  const xpSummaryData = xpQuery.data;
  const refetchXp = xpQuery.refetch;
  const hasSignedInUser = Boolean(catalog?.user);

  useEffect(() => {
    const onRetention = () => {
      if (hasSignedInUser) void refetchXp();
    };
    window.addEventListener("lummeo:retention-updated", onRetention);
    return () =>
      window.removeEventListener("lummeo:retention-updated", onRetention);
  }, [hasSignedInUser, refetchXp]);

  const streak = useMemo(
    () =>
      Math.max(
        currentStreak(activeDays, new Date(now)),
        localRetention.streak,
        xpSummaryData?.streak?.currentDays ?? 0,
      ),
    [activeDays, now, localRetention.streak, xpSummaryData],
  );

  const xp = useMemo(() => {
    if (catalog?.user && typeof xpSummaryData?.totalXp === "number") {
      return Math.max(xpSummaryData.totalXp, localRetention.totalXp);
    }
    const learnedCount =
      catalog?.words.filter((w) => {
        const st = states[w.id];
        return Boolean(
          st && (st.mastered || st.box > 1 || st.correct_streak > 0),
        );
      }).length ?? 0;
    const computed =
      learnedCount * XP_RULES.NEW_WORD +
      events.length * XP_RULES.REVIEW_CORRECT;
    return Math.max(computed, localRetention.totalXp);
  }, [
    catalog?.user,
    catalog?.words,
    states,
    events.length,
    xpSummaryData,
    localRetention.totalXp,
  ]);

  // Theme toggle state (light / dark) + Command Palette (Cmd/Ctrl+K)
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { theme, toggleTheme } = useThemeMode();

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

  const packLevels = [
    ...new Set(catalog?.words.map((w) => w.level.split(".")[0]) ?? []),
  ]
    .sort()
    .join(" / ");

  const due = useMemo(() => {
    const serverDue =
      catalog?.words.filter(
        (w) => states[w.id] && Date.parse(states[w.id].due_at) <= now,
      ).length ?? 0;
    return Math.max(serverDue, localRetention.srsDue);
  }, [catalog?.words, states, now, localRetention.srsDue]);

  // Breadcrumbs text based on current route
  const breadcrumb = useMemo(() => {
    if (path === "/") {
      return {
        title: "Asosiy",
        subtitle: "Bugungi dars va qidiruv",
      };
    }
    if (path.startsWith("/search") || path.startsWith("/de/")) {
      return {
        title: "Qidirish",
        subtitle: "Nemischa–O‘zbekcha lug‘at va tarjimon",
      };
    }
    if (path.startsWith("/roadmap") || path.startsWith("/lesson")) {
      return {
        title: "Yo‘l xaritasi",
        subtitle: "A0 dan C1 gacha bosqichma-bosqich darslar",
      };
    }
    if (path.startsWith("/a0")) {
      return {
        title: "0 dan boshlash (A0)",
        subtitle: "Alifbo va eng kerakli 100 so‘z",
      };
    }
    if (path.startsWith("/video")) {
      return {
        title: "Video darslar",
        subtitle: "Rasmiy video, subtitr va gapirish mashqi",
      };
    }
    if (path.startsWith("/words")) {
      return {
        title: "So‘zlarim",
        subtitle: "Saqlangan so‘zlar va takrorlash",
      };
    }
    if (path.startsWith("/mock") || path.startsWith("/tests")) {
      return {
        title: "MOCK",
        subtitle: "A1–B2 mock testlar",
      };
    }
    if (path.startsWith("/tutor")) {
      return {
        title: "AI Repetitor",
        subtitle: "Grammatika savollari va rolli suhbat",
      };
    }
    if (path.startsWith("/essay") || path.startsWith("/ai-essay")) {
      return {
        title: "Insho tekshiruvi",
        subtitle: "Yozma mashq va xatolar tahlili",
      };
    }
    if (path.startsWith("/speaking")) {
      return {
        title: "Talaffuz mashqi",
        subtitle: "Ovozli gapirish va tekshirish",
      };
    }
    if (path.startsWith("/stats") || path === "/progress") {
      return {
        title: "Statistika",
        subtitle: "Haftalik natijalar va faollik",
      };
    }
    if (path.startsWith("/settings")) {
      return {
        title: "Sozlamalar",
        subtitle: "Til, mavzu va kunlik maqsad",
      };
    }
    if (path.startsWith("/profile")) {
      return {
        title: "Profil",
        subtitle: "Natijalar, yutuqlar va reyting",
      };
    }
    return {
      title: "Lummeo",
      subtitle: "Nemis tilini oson o‘rganing",
    };
  }, [path]);

  const isHydratingSession = status === "loading" && !catalog?.user;
  const userName =
    catalog?.user?.display_name ||
    (isHydratingSession ? "Yuklanmoqda..." : "O‘quvchi");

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
        <aside className="hidden md:flex md:w-[76px] lg:w-[256px] shrink-0 flex-col justify-between border-r border-[var(--line)] bg-[var(--card)] md:px-3 lg:px-5 py-5 lg:py-7 min-h-screen sticky top-0 z-30 select-none transition-[width]">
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
            <nav className="mt-6 lg:mt-0 space-y-1" aria-label="Asosiy menyu">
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
                    className={`flex items-center justify-center lg:justify-between min-h-[42px] rounded-xl px-2 lg:px-3.5 py-2 text-sm font-bold transition-all duration-150 ${
                      active
                        ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] shadow-xs"
                        : "text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="relative">
                        <Icon name={icon} className="size-5 shrink-0" />
                        {href === "/" && due > 0 ? (
                          <span
                            aria-hidden="true"
                            className="absolute -top-1 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--lm-amber)] px-1 text-[9px] font-black text-[var(--lm-on-amber)]"
                          >
                            {due > 99 ? "99+" : due}
                          </span>
                        ) : null}
                      </span>
                      <span className="hidden lg:inline">{text}</span>
                    </div>

                    {badgeDot && (
                      <span className="hidden lg:inline-block size-2 rounded-full bg-[var(--lm-amber)]" />
                    )}
                  </Link>
                );
              })}

              <div className="hidden lg:block pt-5 pb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                MASHQLAR VA HISOB
              </div>

              {desktopExtraNavigation.map(
                ({ href, label: text, icon, badgeDot }) => {
                  const active = isTabActive(href, path);
                  return (
                    <Link
                      key={href}
                      href={href}
                      title={text}
                      aria-label={text}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-center lg:justify-between min-h-[42px] rounded-xl px-2 lg:px-3.5 py-2 text-sm font-bold transition-all duration-150 ${
                        active
                          ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] shadow-xs"
                          : "text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon name={icon} className="size-5 shrink-0" />
                        <span className="hidden lg:inline">{text}</span>
                      </div>
                      {badgeDot && (
                        <span className="hidden lg:inline-block size-2 rounded-full bg-[var(--lm-amber)]" />
                      )}
                    </Link>
                  );
                },
              )}
            </nav>
          </div>

          {/* Bottom Sidebar Profile */}
          <div className="flex flex-col gap-2 pt-4 mt-6">
            <Link
              href="/profile"
              title={userName}
              className="flex min-h-11 items-center justify-center lg:justify-start gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--soft)]/70 md:p-1.5 lg:px-3 lg:py-2.5 hover:border-[var(--lm-primary)]/40 transition-colors"
            >
              <div className="relative size-9 rounded-full bg-[var(--lm-primary)] text-[var(--lm-on-primary)] flex items-center justify-center text-xs font-black shrink-0">
                {userName.charAt(0).toUpperCase()}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-[var(--lm-amber)] ring-2 ring-[var(--card)]"
                />
              </div>
              <div className="hidden lg:block min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[var(--text)]">
                  {userName}
                </p>
                <p className="truncate text-[11px] text-[var(--muted)]">
                  Profilni ko‘rish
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
        {/* TOP HEADER BAR (Mobile/Mini App Top-Left Profile + Global Badges) */}
        <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--card)]/90 pt-[var(--tma-safe-top,env(safe-area-inset-top))] backdrop-blur-md transition-colors">
          <div className="mx-auto flex h-14 sm:h-16 w-full max-w-[1380px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
            {/* Left: Breadcrumbs on Tablet/Desktop, Top-Left Profile Pill + Mark on Mobile/Mini App */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="hidden md:flex items-center gap-2 text-sm">
                <span className="font-bold text-[var(--text)]">
                  {breadcrumb.title}
                </span>
                <span className="text-[var(--muted)]">/</span>
                <span className="truncate text-xs font-medium text-[var(--muted)]">
                  {breadcrumb.subtitle}
                </span>
              </div>

              {/* Mobile & Telegram Mini App Top-Left Profile Button */}
              <div className="flex items-center gap-2 md:hidden min-w-0">
                <Link
                  href="/profile"
                  aria-label={`Profil: ${userName}`}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border pl-1 pr-2.5 py-1 shadow-xs transition-all active:scale-95 ${
                    isTabActive("/profile", path)
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                      : "border-[var(--line)] bg-[var(--card)] text-[var(--text)] hover:border-[var(--lm-primary)]/50"
                  }`}
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--lm-primary)] to-[var(--lm-primary-hover)] text-xs font-bold text-white shadow-xs">
                    {isHydratingSession
                      ? "·"
                      : userName.charAt(0).toUpperCase()}
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-[var(--lm-amber)] ring-2 ring-[var(--card)]"
                    />
                  </span>
                  <span className="max-w-[76px] truncate text-xs font-semibold">
                    {isHydratingSession
                      ? "..."
                      : userName === "O‘quvchi"
                        ? "Profil"
                        : userName.split(" ")[0]}
                  </span>
                </Link>

                <Link
                  href="/"
                  aria-label="Lummeo"
                  className="hidden min-[380px]:inline-flex items-center justify-center rounded-xl p-1 hover:opacity-90 transition-opacity"
                >
                  <BrandMark className="size-6 shrink-0" />
                </Link>
              </div>
            </div>

            {/* Right: Command Palette, Badges (Streak, XP, Theme) */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {/* Cmd/Ctrl+K Command Palette Trigger */}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Tezkor qidiruv (Ctrl+K)"
                className="hidden md:inline-flex min-h-11 shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-3.5 text-xs font-semibold text-[var(--muted)] hover:border-[var(--lm-primary)] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                <Icon name="search" className="size-4 shrink-0" />
                <span className="whitespace-nowrap">Qidirish...</span>
                <kbd className="shrink-0 rounded-md bg-[var(--soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  ⌘K
                </kbd>
              </button>

              {/* Streak Capsule */}
              <Link
                href="/stats"
                className="flex min-h-[38px] sm:min-h-[40px] shrink-0 whitespace-nowrap items-center gap-1 sm:gap-1.5 rounded-full bg-[var(--amber-soft)] px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-bold text-[var(--amber-text)] tabular-nums hover:opacity-90 transition-opacity"
              >
                <LummeoIcon
                  name="flame"
                  className="size-3.5 text-[var(--lm-amber)]"
                />
                <span>
                  {isHydratingSession && streak === 0 ? "…" : `${streak} kun`}
                </span>
              </Link>

              {/* XP Capsule */}
              <Link
                href="/stats"
                className="flex min-h-[38px] sm:min-h-[40px] shrink-0 whitespace-nowrap items-center gap-1 sm:gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-bold text-[var(--text)] tabular-nums shadow-xs hover:border-primary/40 transition-colors"
              >
                <LummeoIcon
                  name="bolt"
                  className="size-3.5 text-[var(--lm-amber)]"
                />
                <span>
                  {(isHydratingSession ||
                    (hasSignedInUser && xpSummaryData === undefined)) &&
                  xp === 0
                    ? "…"
                    : `${xp.toLocaleString()} XP`}
                </span>
              </Link>

              {/* Theme Toggle Button */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Rejimni o‘zgartirish (Light / Dark)"
                className="btn-press flex size-10 sm:size-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--lm-primary)] transition-colors"
              >
                <Icon
                  name={theme === "dark" ? "sun" : "moon"}
                  className="size-4 sm:size-5"
                />
              </button>

              {/* Tablet-only Profile Avatar (hidden on <md because Mobile puts it top-left, hidden on lg+ because Sidebar has it) */}
              <Link
                href="/profile"
                aria-label={userName}
                className="hidden md:flex lg:hidden size-11 items-center justify-center rounded-full bg-[var(--lm-primary)] text-white font-bold text-sm shadow-xs"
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
              ? "py-4 pb-[calc(24px+var(--tma-safe-bottom,env(safe-area-inset-bottom)))] max-w-[900px]"
              : "py-4 pb-[calc(98px+var(--tma-safe-bottom,env(safe-area-inset-bottom)))] md:py-8 md:pb-12 max-w-[1380px]"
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
                <span className="size-2 rounded-full bg-[var(--lm-amber)]" />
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

          <main id="main-content" className="min-w-0 overflow-x-clip">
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
                  href="/stats"
                  className="inline-flex items-center gap-1.5 font-medium hover:text-primary transition-colors"
                >
                  <Icon name="chart" className="size-4" />
                  <span>Statistika</span>
                </Link>
                <Link
                  href="/welcome"
                  className="inline-flex items-center gap-1.5 font-medium hover:text-primary transition-colors"
                >
                  <span>Tanishtiruv</span>
                </Link>
              </div>
              <span className="tabular-nums">
                {packLevels ? `${packLevels} · ` : ""}DE / UZ
              </span>
            </footer>
          ) : null}
        </div>
      </div>

      {/* MOBILE FLOATING BOTTOM TAB BAR (Phones < 768px & Telegram Mini App — Dedicated MOCK button) */}
      {!immersive && (
        <nav
          aria-label={t("navigation")}
          className="fixed inset-x-3 bottom-[max(10px,var(--tma-safe-bottom,env(safe-area-inset-bottom)))] z-40 grid grid-cols-5 gap-1 rounded-[24px] border border-[var(--line)] bg-[var(--card)]/92 backdrop-blur-xl p-1.5 md:hidden shadow-[var(--lm-shadow-floating)] touch-manipulation"
        >
          {mobileNavigation.map(({ href, uzLabel, icon, badgeDot }) => {
            const active = isTabActive(href, path);
            const isMock = href === "/mock";
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-[18px] px-1 py-1.5 text-[10px] sm:text-[11px] font-semibold active:scale-95 transition-all duration-150 ${
                  active
                    ? isMock
                      ? "bg-gradient-to-br from-[var(--lm-primary)] to-[var(--lm-primary-hover)] text-white shadow-md ring-1 ring-[var(--lm-primary-hover)]/40"
                      : "bg-[var(--lm-primary)] text-white shadow-sm"
                    : isMock
                      ? "text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)]/60"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <span className="relative">
                  <Icon
                    name={icon}
                    className={`size-5 shrink-0 ${
                      active && isMock ? "text-[#FFE29A]" : ""
                    }`}
                  />
                  {badgeDot && !active && (
                    <span className="absolute -top-0.5 -right-1 size-2 rounded-full bg-[var(--lm-amber)] ring-2 ring-[var(--card)]" />
                  )}
                  {href === "/" && due > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--lm-amber)] px-1 text-[10px] font-bold text-[var(--lm-on-amber)]"
                    >
                      {due > 99 ? "99+" : due}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`truncate ${isMock ? "font-bold tracking-wide" : ""}`}
                >
                  {uzLabel}
                </span>
              </Link>
            );
          })}
        </nav>
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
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
