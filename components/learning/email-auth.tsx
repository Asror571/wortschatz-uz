"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { emailCredentials, emailForgotSchema } from "@/lib/auth/email";

export function EmailAuth({
  defaultIntent = "login",
  canRegister = true,
  nextPath,
}: {
  defaultIntent?: "login" | "register";
  canRegister?: boolean;
  nextPath?: string;
}) {
  const t = useTranslations("Auth");
  const [intent, setIntent] = useState<"login" | "register" | "forgot">(
    canRegister ? defaultIntent : "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<
    | "emailError"
    | "emailRate"
    | "emailUnavailable"
    | "emailConfirmation"
    | "emailResetSent"
    | "emailBlocked"
    | null
  >(null);

  const valid =
    intent === "forgot"
      ? emailForgotSchema.safeParse({ intent: "forgot", email: email.trim() })
          .success
      : emailCredentials.safeParse({
          intent,
          email: email.trim(),
          password,
        }).success;

  async function submit() {
    if (busy || !valid) return;
    setBusy(true);
    setMessage(null);
    try {
      const payload =
        intent === "forgot"
          ? { intent: "forgot", email: email.trim() }
          : { intent, email: email.trim(), password };
      const response = await fetch("/auth/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorBody = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setMessage(
          response.status === 403 && errorBody.error === "blocked"
            ? "emailBlocked"
            : response.status === 429
              ? "emailRate"
              : response.status >= 500
                ? "emailUnavailable"
                : "emailError",
        );
        return;
      }
      const data = (await response.json().catch(() => ({}))) as {
        status?: string;
        redirectTo?: string;
      };
      setPassword("");
      if (intent === "forgot") {
        setMessage("emailResetSent");
      } else if (data.status === "signedIn" || intent === "login") {
        const safeNextTarget =
          nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
            ? `/auth/complete?next=${encodeURIComponent(nextPath)}`
            : "/auth/complete";
        const nextUrl =
          data.redirectTo && data.redirectTo.startsWith("/")
            ? data.redirectTo
            : safeNextTarget;
        window.location.assign(new URL(nextUrl, window.location.origin).href);
      } else {
        setMessage("emailConfirmation");
      }
    } catch {
      setMessage("emailUnavailable");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details
      open={defaultIntent === "register" && canRegister}
      className="rounded-2xl border border-[#E7E5DF] bg-[#FAF9F6] p-4 dark:border-white/10 dark:bg-[#1C1A3B]"
    >
      <summary className="flex min-h-10 cursor-pointer items-center text-sm font-bold text-[#141328] dark:text-[#F5F4FF]">
        {t("emailOption")}
      </summary>
      <form
        className="mt-4 grid gap-3.5"
        aria-busy={busy}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {canRegister && intent !== "forgot" && (
          <div
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#EFECE6] p-1 dark:bg-[#14132B]"
            aria-label={t("emailMode")}
          >
            {(["login", "register"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                disabled={busy}
                aria-pressed={intent === mode}
                className={`min-h-9 rounded-lg px-2 text-xs font-bold transition-colors cursor-pointer ${
                  intent === mode
                    ? "bg-[#4338CA] text-white dark:bg-[#5B52EE]"
                    : "text-[#565472] hover:text-[#141328] dark:text-[#A5A3C6] dark:hover:text-white"
                }`}
                onClick={() => {
                  setIntent(mode);
                  setPassword("");
                  setVisible(false);
                  setMessage(null);
                }}
              >
                {t(mode === "login" ? "emailLogin" : "emailRegister")}
              </button>
            ))}
          </div>
        )}

        <label
          className="grid gap-1.5 text-xs font-bold text-[#141328] dark:text-[#F5F4FF]"
          htmlFor="auth-email"
        >
          {t("emailLabel")}
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
            className="min-h-11 w-full rounded-xl border border-[#D8D6CE] bg-white px-3.5 text-sm text-[#141328] !outline-none focus:border-[#4338CA] dark:border-white/15 dark:bg-[#14132B] dark:text-white dark:focus:border-[#818CF8]"
          />
        </label>

        {intent !== "forgot" && (
          <>
            <label
              className="grid gap-1.5 text-xs font-bold text-[#141328] dark:text-[#F5F4FF]"
              htmlFor="auth-password"
            >
              {t("emailPassword")}
              <input
                id="auth-password"
                name="password"
                type={visible ? "text" : "password"}
                autoComplete={
                  intent === "register" ? "new-password" : "current-password"
                }
                minLength={intent === "register" ? 8 : 1}
                maxLength={128}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                aria-describedby="auth-password-help"
                className="min-h-11 w-full rounded-xl border border-[#D8D6CE] bg-white px-3.5 text-sm text-[#141328] !outline-none focus:border-[#4338CA] dark:border-white/15 dark:bg-[#14132B] dark:text-white dark:focus:border-[#818CF8]"
              />
            </label>

            <div className="flex items-center justify-between gap-2">
              <p
                id="auth-password-help"
                className="text-[11px] leading-4 text-[#565472] dark:text-[#A5A3C6]"
              >
                {t(
                  intent === "register"
                    ? "emailPasswordHelp"
                    : "emailPasswordExisting",
                )}
              </p>
              <button
                type="button"
                disabled={busy}
                aria-pressed={visible}
                className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-[#4338CA] hover:underline cursor-pointer dark:text-[#A5B4FC]"
                onClick={() => setVisible(!visible)}
              >
                {t(visible ? "hidePassword" : "showPassword")}
              </button>
            </div>
          </>
        )}

        {message ? (
          <p
            role={
              message === "emailConfirmation" || message === "emailResetSent"
                ? "status"
                : "alert"
            }
            className="rounded-xl bg-[#EEF2FF] p-3 text-xs leading-5 font-medium text-[#1E1B4B] dark:bg-[#4338CA]/30 dark:text-[#E0E7FF]"
          >
            {t(message)}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy || !valid}
          className="min-h-11 rounded-xl bg-[#4338CA] px-4 text-sm font-bold text-white transition-colors hover:bg-[#3730A3] disabled:opacity-50 cursor-pointer dark:bg-[#5B52EE] dark:hover:bg-[#4F46E5]"
        >
          {t(
            busy
              ? "emailWorking"
              : intent === "forgot"
                ? "emailForgotSend"
                : intent === "login"
                  ? "emailLogin"
                  : "emailRegister",
          )}
        </button>

        <div className="flex justify-end">
          {intent === "forgot" ? (
            <button
              type="button"
              onClick={() => {
                setIntent("login");
                setMessage(null);
              }}
              className="text-xs font-bold text-[#4338CA] hover:underline cursor-pointer dark:text-[#A5B4FC]"
            >
              {t("emailBackLogin")}
            </button>
          ) : intent === "login" ? (
            <button
              type="button"
              onClick={() => {
                setIntent("forgot");
                setPassword("");
                setMessage(null);
              }}
              className="text-xs font-bold text-[#565472] hover:text-[#4338CA] hover:underline cursor-pointer dark:text-[#A5A3C6]"
            >
              {t("emailForgot")}
            </button>
          ) : null}
        </div>
      </form>
    </details>
  );
}
