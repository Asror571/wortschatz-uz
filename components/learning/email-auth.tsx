"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { emailCredentials } from "@/lib/auth/email";
import { Button } from "@/components/ui/button";

export function EmailAuth() {
  const t = useTranslations("Auth");
  const [intent, setIntent] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<"emailError" | "emailRate" | "emailUnavailable" | "emailConfirmation" | null>(null);
  const valid = emailCredentials.safeParse({ intent, email: email.trim(), password }).success;
  async function submit() {
    if (busy || !valid) return;
    setBusy(true); setMessage(null);
    try {
      const response = await fetch("/auth/email", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent, email: email.trim(), password }),
      });
      if (!response.ok) { setMessage(response.status === 429 ? "emailRate" : response.status >= 500 ? "emailUnavailable" : "emailError"); return; }
      setPassword("");
      if (intent === "login") window.location.assign(new URL("/auth/complete", window.location.origin).href);
      else setMessage("emailConfirmation");
    } catch { setMessage("emailUnavailable"); }
    finally { setBusy(false); }
  }
  return (
    <details className="mt-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-[var(--ds-ink)]">{t("emailOption")}</summary>
      <form className="mt-4 grid gap-4" aria-busy={busy} onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <div className="grid grid-cols-2 gap-2" aria-label={t("emailMode")}>
          {(["login", "register"] as const).map((mode) => <button key={mode} type="button" disabled={busy} aria-pressed={intent === mode} className={`min-h-11 rounded-xl px-2 text-sm font-semibold ${intent === mode ? "bg-[var(--ds-blue)] text-[var(--ds-onBlue)]" : "bg-[var(--ds-pale)] text-[var(--ds-ink)]"}`} onClick={() => { setIntent(mode); setPassword(""); setVisible(false); setMessage(null); }}>{t(mode === "login" ? "emailLogin" : "emailRegister")}</button>)}
        </div>
        <label className="grid gap-2 text-sm font-medium" htmlFor="auth-email">{t("emailLabel")}<input id="auth-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} className="min-h-12 w-full rounded-xl border border-[var(--ds-controlBorder)] bg-[var(--ds-surface)] px-3 text-base text-[var(--ds-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" /></label>
        <label className="grid gap-2 text-sm font-medium" htmlFor="auth-password">{t("emailPassword")}<input id="auth-password" name="password" type={visible ? "text" : "password"} autoComplete={intent === "register" ? "new-password" : "current-password"} minLength={intent === "register" ? 8 : 1} maxLength={128} required value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} aria-describedby="auth-password-help" className="min-h-12 w-full rounded-xl border border-[var(--ds-controlBorder)] bg-[var(--ds-surface)] px-3 text-base text-[var(--ds-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" /></label>
        <div className="flex items-center justify-between gap-2"><p id="auth-password-help" className="text-xs leading-5 text-[var(--ds-muted)]">{t(intent === "register" ? "emailPasswordHelp" : "emailPasswordExisting")}</p><button type="button" disabled={busy} aria-pressed={visible} className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-[var(--ds-blue)]" onClick={() => setVisible(!visible)}>{t(visible ? "hidePassword" : "showPassword")}</button></div>
        {message ? <p role={message === "emailConfirmation" ? "status" : "alert"} className="rounded-xl bg-[var(--ds-pale)] p-3 text-sm leading-6 text-[var(--ds-ink)]">{t(message)}</p> : null}
        <Button type="submit" disabled={busy || !valid} className="min-h-12 rounded-xl bg-[var(--ds-blue)]">{t(busy ? "emailWorking" : intent === "login" ? "emailLogin" : "emailRegister")}</Button>
      </form>
    </details>
  );
}
