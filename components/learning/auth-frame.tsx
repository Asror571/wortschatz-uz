"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { BrandLogo, BrandMark } from "@/components/design/brand";
import { ArticleChip, LummeoIcon } from "@/components/lummeo";
import { useThemeMode } from "@/lib/preferences/use-theme-mode";

export function AuthFrame({
  children,
  mode = "login",
}: {
  children: ReactNode;
  mode?: "login" | "register";
}) {
  const t = useTranslations("Auth");
  const { isDark, toggleTheme } = useThemeMode();

  return (
    <div className="min-h-dvh bg-[#FAF9F6] text-[#141328] transition-colors duration-200 dark:bg-[#0B0A1A] dark:text-[#F5F4FF] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      <a
        href="#auth-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-white focus:p-4 dark:focus:bg-[#14132B]"
      >
        {t("skip")}
      </a>

      {/* LEFT BRAND SHOWCASE (matched directly to Lummeo BrandMark palette) */}
      <aside className="relative overflow-hidden bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] px-6 py-5 text-white sm:px-10 lg:flex lg:min-h-dvh lg:flex-col lg:px-14 lg:py-10">
        {/* Soft architectural arcs echoing the BrandMark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[#7C76F0]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#F59E0B]/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-white hover:opacity-90 transition-opacity"
          >
            <BrandMark className="h-10 w-10" />
            <span>lummeo</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Yorug‘ rejim" : "Tungi rejim"}
            className="grid size-10 place-items-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer lg:hidden"
          >
            <LummeoIcon name={isDark ? "sun" : "moon"} className="size-4" />
          </button>
        </div>

        <div className="relative z-10 mx-auto hidden w-full max-w-lg py-14 lg:my-auto lg:block">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#FDE68A]">
            <span className="size-2 rounded-full bg-[#F59E0B]" />
            {mode === "register"
              ? "100% BEPUL HISOB · A0 → B2"
              : t("heroEyebrow")}
          </span>

          <h2 className="mt-7 max-w-md font-display text-[clamp(2.2rem,3.2vw,3.1rem)] font-extrabold leading-[1.12] tracking-tight text-white">
            {mode === "register"
              ? "Nemis tilini bugundan tizimli boshlang."
              : t("heroTitle")}
          </h2>

          <p className="mt-5 max-w-md text-base leading-7 text-white/80">
            {t("heroDescription")}
          </p>

          <ul className="mt-8 grid gap-4">
            {[
              { icon: "cards" as const, text: "Aqlli kartochkalar va FSRS ilmiy takrorlash" },
              { icon: "sparkles" as const, text: "O‘zbekcha qiyosiy AI Repetitor va Insho tekshiruvi" },
              { icon: "smartphone" as const, text: "Web va Telegram Mini Ilovada yagona hisob" },
            ].map((item) => (
              <li
                key={item.text}
                className="flex items-center gap-3 text-sm font-medium text-white/95"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-[#FDE68A]">
                  <LummeoIcon name={item.icon} className="size-5" />
                </span>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>

          {/* Mini Logo-matched German Preview Card */}
          <div className="mt-10 rounded-2xl border border-white/15 bg-[#100F26]/55 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ArticleChip article="der" size="sm" />
                <ArticleChip article="die" size="sm" />
                <ArticleChip article="das" size="sm" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                10 daqiqa / kun
              </span>
            </div>
            <p className="mt-3 text-base font-semibold leading-6 text-white">
              “Bugun ozgina o‘rganing — ertaga ishonch bilan gapiring.”
            </p>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none absolute -right-7 -bottom-10 hidden select-none text-[150px] font-extrabold tracking-tighter text-white/[0.04] lg:block"
        >
          der die das
        </p>

        <p className="relative z-10 hidden text-xs font-medium text-white/70 lg:block">
          {t("heroFooter")}
        </p>
      </aside>

      {/* RIGHT AUTH FORM CANVAS */}
      <main
        id="auth-content"
        className="flex min-w-0 flex-col px-4 py-6 sm:px-10 lg:px-14 lg:py-10"
      >
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-bold text-[#565472] hover:bg-[#EFECE6] hover:text-[#141328] transition-colors dark:text-[#A5A3C6] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <LummeoIcon name="arrowLeft" className="size-4" />
            <span>Bosh sahifa</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Yorug‘ rejim" : "Tungi rejim"}
            className="hidden lg:grid size-10 place-items-center rounded-xl border border-[#E7E5DF] bg-white text-[#565472] hover:text-[#141328] transition-colors cursor-pointer dark:border-white/10 dark:bg-[#14132B] dark:text-[#A5A3C6] dark:hover:text-white"
          >
            <LummeoIcon name={isDark ? "sun" : "moon"} className="size-4" />
          </button>
        </div>

        <div className="mx-auto my-auto w-full max-w-[460px] py-6">
          <div className="rounded-[28px] border border-[#E7E5DF] bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#14132B]">
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <BrandLogo compact />
            </div>
            {children}
          </div>
        </div>

        <p className="mx-auto max-w-[460px] text-center text-xs leading-5 text-[#565472] dark:text-[#A5A3C6]">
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

export function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.3 0-.6-.1-1.1-.2-1.6H12Z"
      />
      <path
        fill="#34A853"
        d="M3.7 7.5 6.9 9.8C7.8 7.5 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5c-3.7 0-6.9 2.1-8.3 5Z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.5c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2l-3.1 2.4c1.5 3.2 4.8 5.5 8.8 5.5Z"
      />
      <path
        fill="#4285F4"
        d="M20.9 10.6H12v3.9h5.4c-.3 1.2-1 2.2-2 2.9l2.9 2.4c1.7-1.6 2.8-3.9 2.8-6.6 0-.7-.1-1.4-.2-2Z"
      />
    </svg>
  );
}
