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
import { AuthFrame, TelegramMark } from "./auth-frame";
import { Icon } from "@/components/design/icon";
import { useLearning } from "./provider";
import { Button } from "@/components/ui/button";
function TelegramLoginWidget({
  botUsername,
  onSuccess,
  onError,
}: {
  botUsername: string;
  onSuccess: () => void;
  onError: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !botUsername) return;

    const w = window as unknown as Record<string, unknown>;
    w.onTelegramWidgetAuth = async (user: Record<string, unknown>) => {
      try {
        const res = await fetch("/api/auth/telegram/widget", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(user),
        });
        if (!res.ok) throw new Error("widget_auth");
        onSuccess();
      } catch {
        onError();
      }
    };

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername.replace(/^@/, ""));
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "14");
    script.setAttribute("data-request-access", "write");
    script.setAttribute("data-onauth", "onTelegramWidgetAuth(user)");
    el.innerHTML = "";
    el.appendChild(script);

    return () => {
      delete w.onTelegramWidgetAuth;
      el.innerHTML = "";
    };
  }, [botUsername, onSuccess, onError]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-12 items-center justify-center"
    />
  );
}

export function Login({
  google,
  telegram,
  email = false,
  failed,
  connected,
  botCodeEnabled = false,
  botCodeLinked = false,
  botUsername,
}: {
  email?: boolean;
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
  async function start(
    provider: "google" | "telegram",
    intent: "login" | "link" = "login",
  ) {
    setBusy(true);
    setError(false);
    try {
      const response = await fetch(`/auth/social/${provider}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent }),
      });
      if (!response.ok) throw new Error("auth");
      const raw: unknown = await response.json();
      window.location.assign(z.object({ url: z.url() }).parse(raw).url);
    } catch {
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
      window.location.reload();
    } catch {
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
      setError(true);
      setBusy(false);
    }
  }
  const signedIn = !!catalog?.user || connected.google || connected.telegram;
  return (
    <AuthFrame>
      <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-[var(--ds-pale)] px-3 py-2 text-xs font-semibold text-[var(--ds-green)]">
        <Icon name={signedIn ? "check" : "user"} className="size-4" />
        {t(signedIn ? "accountReady" : "welcomeLabel")}
      </span>
      <h1 className="text-[28px] leading-tight font-bold tracking-tight sm:text-3xl">
        {t(signedIn ? "accountTitle" : "title")}
      </h1>
      <p className="mt-3 leading-7 text-[var(--ds-muted)]">
        {t(signedIn ? "signedIn" : "description")}
      </p>
      {error ? (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-[var(--ds-red)] bg-[var(--ds-surface)] p-4 text-sm leading-6 text-[var(--ds-red)]"
        >
          {t("error")}
        </p>
      ) : null}
      <div className="mt-7 grid gap-3" aria-busy={busy}>
        {signedIn ? (
          <>
            <Button
              variant="outline"
              className="min-h-14 justify-start gap-3 rounded-xl"
              disabled={busy || !google || connected.google}
              onClick={() => void start("google", "link")}
            >
              <span
                aria-hidden="true"
                className="grid size-7 place-items-center rounded-full border border-[var(--ds-border)] bg-[var(--ds-surface)] font-bold text-[var(--ds-ink)]"
              >
                G
              </span>
              {t(connected.google ? "googleConnected" : "linkGoogle")}
              {connected.google ? (
                <Icon
                  name="check"
                  className="ml-auto size-5 text-emerald-700"
                />
              ) : null}
            </Button>
            <Button
              variant="outline"
              className="min-h-14 justify-start gap-3 rounded-xl"
              disabled={busy || !telegram || connected.telegram}
              onClick={() => void start("telegram", "link")}
            >
              <TelegramMark />
              {t(connected.telegram ? "telegramConnected" : "linkTelegram")}
              {connected.telegram ? (
                <Icon
                  name="check"
                  className="ml-auto size-5 text-emerald-700"
                />
              ) : null}
            </Button>
            <p className="mt-1 text-sm leading-6 text-[var(--ds-muted)]">
              {t("linkHint")}
            </p>
            {botCodeEnabled && connected.telegram ? (
              botCodeLinked ? (
                <p className="flex min-h-12 items-center gap-2 rounded-xl bg-[var(--ds-pale)] px-4 text-sm font-medium text-[var(--ds-green)]">
                  <Icon name="check" />
                  {t("botCodeConnected")}
                </p>
              ) : (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => void enrollBot()}
                  className="min-h-13 gap-2 rounded-xl"
                >
                  <TelegramMark />
                  {t("enableBotCode")}
                </Button>
              )
            ) : null}
            <Link
              href="/"
              className="mt-3 flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[var(--ds-blue)] px-4 font-semibold text-[var(--ds-onBlue)]"
            >
              {t("goHome")}
              <Icon name="arrow" />
            </Link>
            <Link
              href="/auth/complete"
              className="flex min-h-12 items-center justify-center rounded-xl px-4 text-sm font-semibold text-[var(--ds-blue)] hover:bg-[var(--ds-pale)]"
            >
              {t("merge")}
            </Link>
            <button
              disabled={busy}
              onClick={() => void logout()}
              className="min-h-12 rounded-xl text-sm font-medium text-[var(--ds-muted)] hover:bg-[var(--ds-pale)] disabled:opacity-50"
            >
              {t("logout")}
            </button>
          </>
        ) : (
          <>
            <Button
              className="min-h-14 gap-3 rounded-xl bg-[var(--ds-blue)] text-base hover:bg-[var(--ds-blueHover)]"
              disabled={busy || !telegram}
              onClick={() => void start("telegram")}
            >
              <TelegramMark />
              {t("telegram")}
            </Button>
            {botUsername ? (
              <TelegramLoginWidget
                botUsername={botUsername}
                onSuccess={() => {
                  window.location.reload();
                }}
                onError={() => setError(true)}
              />
            ) : null}
            <p className="text-center text-xs leading-6 text-[var(--ds-muted)]">
              {t("telegramHint")}
            </p>
            <div
              aria-hidden="true"
              className="my-2 flex items-center gap-4 text-xs text-[var(--ds-muted)]"
            >
              <span className="h-px flex-1 bg-slate-200" />
              {t("or")}
              <span className="h-px flex-1 bg-slate-200" />
            </div>
            <Button
              variant="outline"
              className="min-h-14 gap-3 rounded-xl text-base"
              disabled={busy || !google}
              onClick={() => void start("google")}
            >
              <span
                aria-hidden="true"
                className="text-xl font-bold text-[var(--ds-ink)]"
              >
                G
              </span>
              {t("google")}
            </Button>
            {email ? <EmailAuth /> : null}
            {!google && !telegram ? (
              <p
                role="status"
                className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"
              >
                {t("providersUnavailable")}
              </p>
            ) : null}
            {busy ? (
              <p
                role="status"
                className="text-center text-sm text-[var(--ds-muted)]"
              >
                {t("openingLogin")}
              </p>
            ) : null}
            <div className="mt-6 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Icon name="cards" />
                {t("tryFirst")}
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)]">
                {t("guestDetail")}
              </p>
              <Link
                href="/study"
                className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--ds-blue)]"
              >
                {t("guest")}
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>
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
  const started = useRef(false);
  async function run() {
    setState("working");
    try {
      const complete = await merge();
      const profile = useOnboarding.getState().profile;
      if (complete && profile) await saveLearningProfile(profile);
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
      setState(complete ? "done" : "deferred");
    } catch {
      setState("error");
    }
  }
  useEffect(() => {
    if (catalog?.user && !started.current) {
      started.current = true;
      void Promise.resolve().then(run);
    }
  }); // Runs once after the provider has a verified account.
  return (
    <Shell>
      <h1 className="text-3xl font-bold">{t("completeTitle")}</h1>
      <p role="status" className="mt-5 leading-7 text-[var(--ds-muted)]">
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
          className="mt-5 inline-flex items-center text-primary underline"
          href="/login"
        >
          {t("title")}
        </Link>
      ) : null}
      <Link
        href="/"
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 font-semibold text-[var(--ds-onBlue)]"
      >
        {t("goHome")}
      </Link>
      {events.length + articlePending > 0 && state === "deferred" ? (
        <p className="mt-3 text-sm text-[var(--ds-muted)]">
          {t("remaining", { count: events.length + articlePending })}
        </p>
      ) : null}
    </Shell>
  );
}
