"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { AuthFrame, TelegramMark } from "./auth-frame";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/design/icon";

export function TelegramCode({ botUrl, username, expiresAt }: { botUrl: string | null; username: string; expiresAt: string | null }) {
  const t = useTranslations("Auth");
  const [stage, setStage] = useState<"start" | "code">("start");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    if (!expiresAt) return;
    const update = () => setRemaining(Math.max(0, Math.ceil((Date.parse(expiresAt) - Date.now()) / 1000)));
    const first = setTimeout(update, 0), timer = setInterval(update, 1000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [expiresAt]);

  // 1-Click Auto-Login polling: as soon as user taps Start in Telegram, log in automatically
  useEffect(() => {
    if (!botUrl || remaining === 0) return;
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch("/api/auth/telegram/poll", { cache: "no-store" });
        if (!res.ok || !active) return;
        const data = (await res.json()) as { authenticated?: boolean; redirectTo?: string };
        if (data.authenticated && data.redirectTo && active) {
          window.location.assign(data.redirectTo);
        }
      } catch {
        // Ignore transient network errors while polling
      }
    };
    const id = setInterval(() => void poll(), 1500);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [botUrl, remaining]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!/^\d{6}$/.test(code) || busy) return;
    setBusy(true); setFailed(false);
    try {
      const r = await fetch("/auth/telegram/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      if (!r.ok) throw new Error("code");
      const raw: unknown = await r.json();
      window.location.assign(z.object({ url: z.url() }).parse(raw).url);
    } catch { setFailed(true); setBusy(false); }
  }
  return <AuthFrame>
    {!botUrl || remaining === 0 ? <>
      <h1 className="text-3xl font-bold tracking-tight">{t("codeExpiredTitle")}</h1><p role="alert" className="mt-4 leading-7 text-[var(--ds-muted)]">{t("codeExpired")}</p>
      <Link href="/login" className="mt-7 flex min-h-12 items-center justify-center rounded-xl bg-[var(--ds-blue)] px-5 font-semibold text-[var(--ds-onBlue)]">{t("restartLogin")}</Link>
    </> : <>
      {stage === "code" ? <button onClick={() => { setStage("start"); setFailed(false); }} className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium"><span aria-hidden="true">←</span>{t("back")}</button> : null}
      <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-[#e5f3fa] text-[var(--ds-blue)]"><TelegramMark /></span>
      <h1 className="text-[28px] leading-tight font-bold tracking-tight sm:text-3xl">{t(stage === "start" ? "botTitle" : "codeTitle")}</h1>
      <p className="mt-3 leading-7 text-[var(--ds-muted)]">{t(stage === "start" ? "botDescription" : "codeDescription", { username })}</p>
      {remaining !== null ? <p className="mt-3 text-xs font-medium tabular-nums text-[var(--ds-muted)]">{t("loginWindowTime", { time: `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}` })}</p> : null}
      {stage === "start" ? <>
        <ol className="mt-7 grid gap-5 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-5">
          {(["botStep1", "botStep2", "botStep3"] as const).map((key, i) => <li key={key} className="flex gap-3 text-sm leading-6"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#eef4ef] text-xs font-bold">{i + 1}</span><span>{t(key, { username })}</span></li>)}
        </ol>
        <a href={botUrl} target="_blank" rel="noopener noreferrer" onClick={() => setStage("code")} className="mt-6 flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[var(--ds-blue)] px-4 font-semibold text-[var(--ds-onBlue)] hover:bg-[var(--ds-blueHover)]"><TelegramMark />{t("openBot")}</a>
        <button onClick={() => setStage("code")} className="mt-3 min-h-12 w-full rounded-xl text-sm font-semibold hover:bg-[var(--ds-pale)]">{t("haveCode")}</button>
      </> : <form onSubmit={event => void submit(event)} className="mt-7">
        <label htmlFor="telegram-code" className="text-sm font-semibold">{t("codeLabel")}</label>
        <input id="telegram-code" autoFocus type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" value={code} disabled={busy} onChange={e => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setFailed(false); }} aria-describedby={failed ? "code-error code-help" : "code-help"} aria-invalid={failed} className="mt-2 min-h-16 w-full rounded-xl border border-[var(--ds-controlBorder)] bg-[var(--ds-surface)] px-4 text-center text-3xl font-semibold tracking-[0.35em] focus:border-[#12638b] focus:outline-2 focus:outline-offset-2 focus:outline-[#12638b]" />
        {failed ? <p id="code-error" role="alert" className="mt-3 rounded-xl bg-[var(--ds-surface)] p-3 text-sm leading-6 text-[var(--ds-red)]">{t("codeError")}</p> : null}
        <Button type="submit" disabled={busy || code.length !== 6} className="mt-5 min-h-13 w-full rounded-xl bg-[var(--ds-blue)]">{t(busy ? "checkingCode" : "verifyCode")}</Button>
        <p id="code-help" className="mt-4 text-sm leading-6 text-[var(--ds-muted)]">{t("codeHelp")}</p>
        <a href={botUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--ds-blue)]"><Icon name="repeat" className="size-4" />{t("newCode")}</a>
      </form>}
      <div className="mt-6 flex items-start gap-2 border-t border-[var(--ds-border)] pt-5 text-xs leading-6 text-[var(--ds-muted)]"><Icon name="check" className="mt-1 size-4 shrink-0" /><p>{t("botPrivacy")}</p></div>
    </>}
  </AuthFrame>;
}
