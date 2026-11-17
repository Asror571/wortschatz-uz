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
import { useLearning } from "./provider";
import { Button } from "@/components/ui/button";
function TelegramWidget({ bot, callback }: { bot: string; callback: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const t = useTranslations("Auth");
  const [error, setError] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.dataset.telegramLogin = bot;
    script.dataset.size = "large";
    script.dataset.authUrl = callback;
    script.dataset.userpic = "false";
    script.onerror = () => setError(true);
    element.replaceChildren(script);
    return () => element.replaceChildren();
  }, [bot, callback]);
  return (
    <div>
      <div ref={ref} className="min-h-11" />
      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-800">
          {t("error")}
        </p>
      ) : null}
    </div>
  );
}
export function Login({
  google,
  telegram,
  failed,
}: {
  google: boolean;
  telegram: boolean;
  failed: boolean;
}) {
  const t = useTranslations("Auth");
  const { catalog } = useLearning();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(failed);
  const [widget, setWidget] = useState<{
    bot: string;
    callback: string;
  } | null>(null);
  async function start(provider: "google" | "telegram") {
    setBusy(true);
    setError(false);
    try {
      const response = await fetch(
        provider === "google" ? "/auth/google" : "/auth/telegram/start",
        { method: "POST" },
      );
      if (!response.ok) throw new Error("auth");
      const raw: unknown = await response.json();
      if (provider === "google") {
        window.location.assign(z.object({ url: z.url() }).parse(raw).url);
      } else {
        setWidget(z.object({ bot: z.string(), callback: z.url() }).parse(raw));
      }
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
  return (
    <Shell>
      <section className="surface mx-auto max-w-[560px] p-6 text-center shadow-[var(--shadow-card)] sm:p-10">
        <h1 className="text-3xl font-bold">
          {catalog?.user ? t("accountTitle") : t("title")}
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          {catalog?.user ? t("signedIn") : t("description")}
        </p>
        {error ? (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
          >
            {t("error")}
          </p>
        ) : null}
        <div className="mt-7 grid gap-3">
          {catalog?.user ? (
            <>
              <Link
                href="/auth/complete"
                className="inline-flex items-center justify-center rounded-xl border border-border bg-white p-3 font-semibold"
              >
                {t("merge")}
              </Link>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => void logout()}
              >
                {t("logout")}
              </Button>
            </>
          ) : (
            <>
              <Button
                disabled={busy || !google}
                onClick={() => void start("google")}
              >
                {t("google")}
              </Button>
              <Button
                variant="outline"
                disabled={busy || !telegram}
                onClick={() => void start("telegram")}
              >
                {t("telegram")}
              </Button>
              {widget ? <TelegramWidget {...widget} /> : null}
              {!google && !telegram ? (
                <p className="text-sm leading-6 text-slate-600">
                  {t("providersUnavailable")}
                </p>
              ) : null}
              <Link
                href="/study"
                className="inline-flex items-center justify-center rounded-xl border border-border p-3 font-semibold text-primary"
              >
                {t("guest")}
              </Link>
              <p className="text-sm leading-6 text-slate-600">
                {t("guestDetail")}
              </p>
            </>
          )}
        </div>
      </section>
    </Shell>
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
      <p role="status" className="mt-5 leading-7 text-slate-600">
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
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 font-semibold text-white"
      >
        {t("goHome")}
      </Link>
      {events.length + articlePending > 0 && state === "deferred" ? (
        <p className="mt-3 text-sm text-slate-600">
          {t("remaining", { count: events.length + articlePending })}
        </p>
      ) : null}
    </Shell>
  );
}
