"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { usePreferences } from "@/lib/preferences/store";
import { useJourney } from "@/lib/navigation/store";
import { useOnboarding } from "@/lib/onboarding/store";
import { saveLearningProfile } from "@/lib/onboarding/client";
import { Shell } from "./shell";
import { EmailAuth } from "./email-auth";
import { AuthFrame, GoogleMark, TelegramMark } from "./auth-frame";
import { Icon } from "@/components/design/icon";
import { LummeoIcon } from "@/components/lummeo";
import { trackAnalyticsFailure } from "@/lib/analytics/lummeo-analytics";
import { clearPanelEntered, markPanelEntered } from "@/lib/auth/panel-gate";
import { useLearning } from "./provider";
import { Button } from "@/components/ui/button";

const AUTH_NEXT_STORAGE_KEY = "lummeo_auth_next";

function safeInternalPath(raw?: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/";
}

export function Login({
  mode = "login",
  nextPath,
  google,
  telegram,
  email = false,
  emailRegister,
  failed,
  connected,
  botCodeEnabled = false,
  botCodeLinked = false,
  botUsername: _botUsername,
}: {
  mode?: "login" | "register";
  nextPath?: string;
  email?: boolean;
  emailRegister?: boolean;
  google: boolean;
  telegram: boolean;
  failed: boolean;
  connected: { google: boolean; telegram: boolean };
  botCodeEnabled?: boolean;
  botCodeLinked?: boolean;
  botUsername?: string;
}) {
  const t = useTranslations("Auth");
  const { catalog } = useLearning();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(failed);
  const resolvedNext = safeInternalPath(nextPath);

  useEffect(() => {
    if (failed) {
      trackAnalyticsFailure("auth", "auth_redirect_failed");
    }
  }, [failed]);

  useEffect(() => {
    if (nextPath && typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(AUTH_NEXT_STORAGE_KEY, resolvedNext);
      } catch {
        // ignore
      }
    }
  }, [nextPath, resolvedNext]);

  async function start(
    provider: "google" | "telegram",
    intent: "login" | "link" = "login",
  ) {
    setBusy(true);
    setError(false);
    try {
      const tgInitData =
        typeof window !== "undefined"
          ? window.Telegram?.WebApp?.initData
          : undefined;
      if (provider === "telegram" && intent === "login" && tgInitData) {
        const webAppRes = await fetch("/api/auth/telegram/webapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: tgInitData }),
        });
        if (!webAppRes.ok) throw new Error("webapp_auth");
        const webAppJson = (await webAppRes.json().catch(() => ({}))) as {
          user?: { onboardingCompleted?: boolean };
        };
        markPanelEntered();
        const dest =
          webAppJson.user?.onboardingCompleted === false
            ? "/onboarding"
            : resolvedNext;
        window.location.assign(dest);
        return;
      }
      const response = await fetch(`/auth/social/${provider}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent }),
      });
      if (!response.ok) throw new Error("auth");
      const raw: unknown = await response.json();
      window.location.assign(z.object({ url: z.url() }).parse(raw).url);
    } catch {
      trackAnalyticsFailure("auth", `${provider}_login_failed`);
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      const response = await fetch("/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("logout");
      clearPanelEntered();
      window.location.assign("/");
    } catch {
      trackAnalyticsFailure("auth", "telegram_enroll_failed");
      setError(true);
      setBusy(false);
    }
  }

  async function enrollBot() {
    setBusy(true);
    setError(false);
    try {
      const r = await fetch("/auth/telegram/enroll", { method: "POST" });
      if (!r.ok) throw new Error("enroll");
      const raw: unknown = await r.json();
      window.location.assign(z.object({ url: z.url() }).parse(raw).url);
    } catch {
      trackAnalyticsFailure("auth", "telegram_enroll_failed");
      setError(true);
      setBusy(false);
    }
  }

  const signedIn = !!catalog?.user || connected.google || connected.telegram;

  return (
    <AuthFrame mode={mode}>
      {!signedIn && (
        <div
          className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F4F3EE] p-1.5 dark:bg-[#1C1A3B]"
          role="tablist"
          aria-label="Kirish yoki ro‘yxatdan o‘tish"
        >
          <Link
            href={
              nextPath
                ? `/login?next=${encodeURIComponent(resolvedNext)}`
                : "/login"
            }
            role="tab"
            aria-selected={mode === "login"}
            className={`flex min-h-10 items-center justify-center rounded-xl text-xs font-extrabold transition-all ${
              mode === "login"
                ? "bg-[#4338CA] text-white shadow-xs dark:bg-[#5B52EE]"
                : "text-[#565472] hover:text-[#141328] dark:text-[#A5A3C6] dark:hover:text-white"
            }`}
          >
            Kirish
          </Link>
          <Link
            href={
              nextPath
                ? `/register?next=${encodeURIComponent(resolvedNext)}`
                : "/register"
            }
            role="tab"
            aria-selected={mode === "register"}
            className={`flex min-h-10 items-center justify-center rounded-xl text-xs font-extrabold transition-all ${
              mode === "register"
                ? "bg-[#4338CA] text-white shadow-xs dark:bg-[#5B52EE]"
                : "text-[#565472] hover:text-[#141328] dark:text-[#A5A3C6] dark:hover:text-white"
            }`}
          >
            Ro‘yxatdan o‘tish
          </Link>
        </div>
      )}

      <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1.5 text-xs font-extrabold text-[#4338CA] dark:bg-[#4338CA]/30 dark:text-[#A5B4FC]">
        <LummeoIcon name={signedIn ? "check" : "user"} className="size-3.5" />
        {signedIn
          ? t("accountReady")
          : mode === "register"
            ? "Yangi hisob yaratish"
            : t("welcomeLabel")}
      </span>

      <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-[#141328] sm:text-[28px] dark:text-[#F5F4FF]">
        {signedIn
          ? t("accountTitle")
          : mode === "register"
            ? "Ro‘yxatdan o‘ting va bepul boshlang"
            : t("title")}
      </h1>

      <p className="mt-2.5 text-sm leading-6 text-[#565472] dark:text-[#A5A3C6]">
        {signedIn
          ? t("signedIn")
          : mode === "register"
            ? "Hisobingiz barcha darslar, AI Repetitor va natijalaringizni saqlab boradi."
            : t("description")}
      </p>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-[#F43F5E]/40 bg-[#FFF1F3] p-3.5 text-xs font-semibold leading-5 text-[#BE123C] dark:bg-[#4C0519]/40 dark:text-[#FDA4AF]"
        >
          {t("error")}
        </p>
      ) : null}

      <div className="mt-6 grid gap-3" aria-busy={busy}>
        {signedIn ? (
          <>
            <button
              type="button"
              disabled={busy || !google || connected.google}
              onClick={() => void start("google", "link")}
              className="flex min-h-13 w-full items-center gap-3 rounded-2xl border border-[#D8D6CE] bg-[#FAF9F6] px-4 text-sm font-bold text-[#141328] transition-colors hover:bg-[#EFECE6] disabled:opacity-60 cursor-pointer dark:border-white/15 dark:bg-[#1C1A3B] dark:text-white"
            >
              <GoogleMark />
              <span>
                {t(connected.google ? "googleConnected" : "linkGoogle")}
              </span>
              {connected.google ? (
                <Icon
                  name="check"
                  className="ml-auto size-5 text-emerald-600 dark:text-emerald-400"
                />
              ) : null}
            </button>

            <button
              type="button"
              disabled={busy || !telegram || connected.telegram}
              onClick={() => void start("telegram", "link")}
              className="flex min-h-13 w-full items-center gap-3 rounded-2xl border border-[#D8D6CE] bg-[#FAF9F6] px-4 text-sm font-bold text-[#141328] transition-colors hover:bg-[#EFECE6] disabled:opacity-60 cursor-pointer dark:border-white/15 dark:bg-[#1C1A3B] dark:text-white"
            >
              <span className="text-[#229ED9]">
                <TelegramMark />
              </span>
              <span>
                {t(connected.telegram ? "telegramConnected" : "linkTelegram")}
              </span>
              {connected.telegram ? (
                <Icon
                  name="check"
                  className="ml-auto size-5 text-emerald-600 dark:text-emerald-400"
                />
              ) : null}
            </button>

            <p className="mt-1 text-xs leading-5 text-[#565472] dark:text-[#A5A3C6]">
              {t("linkHint")}
            </p>

            {botCodeEnabled && connected.telegram ? (
              botCodeLinked ? (
                <p className="flex min-h-11 items-center gap-2 rounded-xl bg-[#ECFDF5] px-4 text-xs font-bold text-[#15803D] dark:bg-[#052E16] dark:text-[#6EE7B7]">
                  <Icon name="check" />
                  {t("botCodeConnected")}
                </p>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void enrollBot()}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#D8D6CE] bg-white px-4 text-sm font-bold text-[#141328] hover:bg-[#F4F3EE] cursor-pointer dark:border-white/15 dark:bg-[#1C1A3B] dark:text-white"
                >
                  <TelegramMark />
                  {t("enableBotCode")}
                </button>
              )
            ) : null}

            <Link
              href={resolvedNext}
              className="mt-2 flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-[#4338CA] px-4 text-sm font-extrabold text-white shadow-xs hover:bg-[#3730A3] transition-colors dark:bg-[#5B52EE]"
            >
              <span>Asosiy panelga o‘tish</span>
              <LummeoIcon name="arrowRight" className="size-4" />
            </Link>

            <Link
              href="/auth/complete"
              className="flex min-h-11 items-center justify-center rounded-xl px-4 text-xs font-bold text-[#4338CA] hover:bg-[#EEF2FF] dark:text-[#A5B4FC] dark:hover:bg-white/10"
            >
              {t("merge")}
            </Link>

            <button
              type="button"
              disabled={busy}
              onClick={() => void logout()}
              className="min-h-11 rounded-xl text-xs font-bold text-[#565472] hover:bg-[#F4F3EE] disabled:opacity-50 cursor-pointer dark:text-[#A5A3C6] dark:hover:bg-white/10"
            >
              {t("logout")}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={busy || !telegram}
              onClick={() => void start("telegram")}
              className="flex min-h-13 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#4338CA] px-5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#3730A3] disabled:opacity-50 cursor-pointer dark:bg-[#5B52EE] dark:hover:bg-[#4F46E5]"
            >
              <TelegramMark />
              <span>
                {mode === "register"
                  ? "Telegram orqali ro‘yxatdan o‘tish"
                  : t("telegram")}
              </span>
            </button>

            {telegram && (
              <p className="text-center text-[11px] leading-4 text-[#565472] dark:text-[#A5A3C6]">
                {t("telegramHint")}
              </p>
            )}

            <button
              type="button"
              disabled={busy || !google}
              onClick={() => void start("google")}
              className="flex min-h-13 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#D8D6CE] bg-white px-5 text-sm font-extrabold text-[#141328] transition-colors hover:bg-[#F4F3EE] disabled:opacity-50 cursor-pointer dark:border-white/15 dark:bg-[#1C1A3B] dark:text-white dark:hover:bg-[#25224B]"
            >
              <GoogleMark />
              <span>
                {mode === "register"
                  ? "Google orqali ro‘yxatdan o‘tish"
                  : t("google")}
              </span>
            </button>

            <div
              aria-hidden="true"
              className="my-1 flex items-center gap-3 text-xs font-semibold text-[#565472] dark:text-[#A5A3C6]"
            >
              <span className="h-px flex-1 bg-[#E7E5DF] dark:bg-white/10" />
              <span>{t("or")}</span>
              <span className="h-px flex-1 bg-[#E7E5DF] dark:bg-white/10" />
            </div>

            {email ? (
              <EmailAuth
                defaultIntent={mode}
                canRegister={emailRegister ?? email}
                nextPath={resolvedNext}
              />
            ) : null}

            {!google && !telegram ? (
              <p
                role="status"
                className="rounded-xl bg-[#FEF3C7] p-3.5 text-xs font-medium leading-5 text-[#92400E] dark:bg-[#3A2B12] dark:text-[#FCD34D]"
              >
                {t("providersUnavailable")}
              </p>
            ) : null}

            {busy ? (
              <p
                role="status"
                className="text-center text-xs font-semibold text-[#565472] dark:text-[#A5A3C6]"
              >
                {t("openingLogin")}
              </p>
            ) : null}
          </>
        )}
      </div>
    </AuthFrame>
  );
}

export function AuthComplete() {
  const t = useTranslations("Auth");
  const { catalog, status, merge, events, articlePending, refresh } =
    useLearning();
  const [state, setState] = useState<
    "waiting" | "working" | "done" | "deferred" | "error"
  >("waiting");
  const [nextTarget, setNextTarget] = useState("/");
  const started = useRef(false);

  useEffect(() => {
    try {
      const urlNext = new URLSearchParams(window.location.search).get("next");
      if (urlNext && urlNext.startsWith("/") && !urlNext.startsWith("//")) {
        queueMicrotask(() => setNextTarget(urlNext));
        return;
      }
      const saved = window.sessionStorage.getItem(AUTH_NEXT_STORAGE_KEY);
      if (saved && saved.startsWith("/") && !saved.startsWith("//")) {
        queueMicrotask(() => setNextTarget(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  async function run() {
    setState("working");
    try {
      const complete = await merge();
      const profile = useOnboarding.getState().profile;
      if (complete && profile) {
        await saveLearningProfile(profile);
        // Clear it so a stale profile from this browser's last guest/account
        // session can never be silently reused for the next signup here.
        useOnboarding.getState().resetProfile();
      }
      const guestPreferences = usePreferences.getState().guest;
      if (complete && guestPreferences) {
        const response = await fetch("/api/learn/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(guestPreferences),
        });
        if (!response.ok) throw new Error("preferences");
        usePreferences.getState().clearGuest();
        await refresh();
      }
      const stars = useJourney.getState().stars.guest ?? [];
      const visible = stars.filter((id) =>
        catalog?.words.some((w) => w.id === id),
      );
      if (complete && visible.length) {
        const r = await fetch("/api/learn/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ word_ids: visible, saved: true }),
        });
        if (!r.ok) throw new Error("save");
        for (const id of visible)
          useJourney.getState().star("guest", id, false);
      }

      let resolvedDest = nextTarget;
      try {
        const urlNext = new URLSearchParams(window.location.search).get("next");
        const storedNext = window.sessionStorage.getItem(AUTH_NEXT_STORAGE_KEY);
        const candidate = urlNext || storedNext;
        if (
          candidate &&
          candidate.startsWith("/") &&
          !candidate.startsWith("//")
        ) {
          resolvedDest = candidate;
        }
      } catch {
        // ignore storage access issues
      }

      try {
        const onbRes = await fetch("/api/profile/onboarding", {
          cache: "no-store",
        });
        if (onbRes.ok) {
          const onb = (await onbRes.json()) as {
            onboardingCompleted?: boolean;
          };
          if (onb.onboardingCompleted === false) {
            resolvedDest = "/onboarding";
          }
        }
      } catch {
        // non-blocking onboarding check
      }

      setNextTarget(resolvedDest);
      setState(complete ? "done" : "deferred");

      if (typeof window !== "undefined") {
        try {
          window.sessionStorage.removeItem(AUTH_NEXT_STORAGE_KEY);
        } catch {
          // ignore
        }
        setTimeout(() => {
          window.location.assign(
            new URL(resolvedDest, window.location.origin).href,
          );
        }, 350);
      }
    } catch {
      trackAnalyticsFailure("auth", "auth_merge_failed");
      setState("error");
    }
  }

  useEffect(() => {
    if (catalog?.user && !started.current) {
      started.current = true;
      markPanelEntered();
      void Promise.resolve().then(run);
    } else if (status === "unavailable" && !started.current) {
      started.current = true;
      void fetch("/api/profile/onboarding", { cache: "no-store" })
        .then((r) =>
          r.ok
            ? (r.json() as Promise<{
                authenticated?: boolean;
                onboardingCompleted?: boolean;
              }>)
            : null,
        )
        .then((d) => {
          if (d?.authenticated) {
            markPanelEntered();
            const fallbackDest =
              d.onboardingCompleted === false ? "/onboarding" : nextTarget;
            window.location.assign(
              new URL(fallbackDest, window.location.origin).href,
            );
          }
        })
        .catch(() => undefined);
    }
  }); // Runs once after the provider has a verified account.

  return (
    <Shell>
      <div className="mx-auto max-w-md py-6">
        <h1 className="font-display text-3xl font-extrabold text-[var(--text)]">
          {t("completeTitle")}
        </h1>
        <p role="status" className="mt-4 text-sm leading-6 text-[var(--muted)]">
          {t(
            state === "done"
              ? "mergeDone"
              : state === "deferred"
                ? "mergeDeferred"
                : state === "error"
                  ? "error"
                  : status === "unavailable"
                    ? "error"
                    : "merging",
          )}
        </p>
        {state === "error" || state === "deferred" ? (
          <Button className="mt-5" onClick={() => void run()}>
            {t("retry")}
          </Button>
        ) : null}
        {status === "ready" && !catalog?.user ? (
          <Link
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#4338CA] px-4 text-sm font-extrabold text-white hover:bg-[#3730A3] transition-colors"
            href="/login"
          >
            {t("title")}
          </Link>
        ) : (
          <Link
            href={nextTarget}
            onClick={() => {
              try {
                window.sessionStorage.removeItem(AUTH_NEXT_STORAGE_KEY);
              } catch {
                // ignore
              }
            }}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#4338CA] px-4 text-sm font-extrabold text-white hover:bg-[#3730A3] transition-colors"
          >
            <span>
              {nextTarget === "/onboarding"
                ? "Boshlang‘ich sozlashga o‘tish"
                : nextTarget !== "/"
                  ? "Tanlagan darsingizga qaytish"
                  : "Asosiy panelga o‘tish"}
            </span>
            <LummeoIcon name="arrowRight" className="size-4" />
          </Link>
        )}
        {events.length + articlePending > 0 && state === "deferred" ? (
          <p className="mt-3 text-sm text-[var(--muted)]">
            {t("remaining", { count: events.length + articlePending })}
          </p>
        ) : null}
      </div>
    </Shell>
  );
}
