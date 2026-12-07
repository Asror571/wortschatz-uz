"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandMark } from "@/components/design/brand";
import { LumiMascot, LummeoIcon } from "@/components/lummeo";
import { useThemeMode } from "@/lib/preferences/use-theme-mode";

type LoginMode = "password" | "passcode";

export function AdminLoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const target =
    nextPath && nextPath.startsWith("/admin") ? nextPath : "/admin";
  const initialError =
    searchParams.get("error") === "forbidden"
      ? "Sizning hisobingizda admin panelga kirish huquqi yo‘q. Admin email/paroli yoki kirish kaliti bilan kiring."
      : null;

  const { theme, toggleTheme } = useThemeMode();
  const [mode, setMode] = useState<LoginMode>("password");
  const [passcodeEnabled, setPasscodeEnabled] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; passcodeEnabled?: boolean } | null) => {
        if (!active || !data) return;
        setPasscodeEnabled(Boolean(data.passcodeEnabled));
        if (data.authenticated) {
          router.replace(target);
        }
      })
      .catch(() => {
        // ignore preflight errors
      });
    return () => {
      active = false;
    };
  }, [router, target]);

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload =
        mode === "passcode"
          ? { mode: "passcode", accessCode: accessCode.trim() }
          : { mode: "password", email: email.trim(), password };
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Admin panelga kirishda xatolik yuz berdi.");
        return;
      }
      router.replace(target);
      router.refresh();
    } catch {
      setError("Server bilan bog‘lanishda xatolik yuz berdi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-[var(--line)] bg-[var(--card)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-primary)]">
              <LummeoIcon name="shield" className="size-3.5" />
              Admin Boshqaruvi
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Mavzuni almashtirish"
              className="flex size-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              <LummeoIcon
                name={theme === "dark" ? "sun" : "moon"}
                className="size-4"
              />
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:border-indigo-500/40 transition-colors"
            >
              <LummeoIcon name="arrowLeft" className="size-3.5" />
              Saytga qaytish
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="grid w-full max-w-4xl gap-8 lg:grid-cols-[1fr_1.05fr] items-center">
          {/* Left Branding Card */}
          <div className="hidden lg:flex flex-col gap-5 rounded-3xl border border-[var(--line)] bg-[var(--card)] p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--amber-soft)] px-3 py-1 text-xs font-bold text-[var(--amber-text)]">
                <LummeoIcon name="sparkles" className="size-3.5" />
                Platforma nazorati
              </span>
              <span className="text-xs font-semibold text-[var(--muted)]">
                Lummeo Admin v2
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="shrink-0">
                <LumiMascot
                  pose="think"
                  size={96}
                  label="Lumi admin yordamchisi"
                />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight">
                  Boshqaruv markazi
                </h1>
                <p className="mt-1 text-sm text-[var(--muted)] leading-relaxed">
                  Ro‘yxatdan o‘tgan foydalanuvchilar, telefon raqamlar,
                  onboarding natijalari, XP va kunlik seriyalarni real vaqtda
                  kuzating.
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 pt-2 text-sm text-[var(--muted)]">
              <li className="flex items-center gap-2.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-emerald-500/15 text-emerald-500">
                  <LummeoIcon name="check" className="size-3.5" />
                </span>
                SMS raqamlar (+998...) va ro‘yxatdan o‘tish kanallari
              </li>
              <li className="flex items-center gap-2.5">
                <span className="grid size-6 place-items-center rounded-lg bg-indigo-500/15 text-indigo-500">
                  <LummeoIcon name="target" className="size-3.5" />
                </span>
                Onboarding maqsad, CEFR daraja va kunlik reja statistikasi
              </li>
              <li className="flex items-center gap-2.5">
                <span className="grid size-6 place-items-center rounded-lg bg-amber-500/15 text-amber-500">
                  <LummeoIcon name="flame" className="size-3.5" />
                </span>
                Har bir o‘quvchining XP, seriya va tugatgan darslari
              </li>
            </ul>
          </div>

          {/* Right Login Form */}
          <div className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-500 mb-3">
                <LummeoIcon name="lock" className="size-3.5" />
                Himoyalangan kirish
              </div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Admin panelga kirish
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Faqat tasdiqlangan administratorlar uchun alohida kirish oynasi.
              </p>
            </div>

            {passcodeEnabled ? (
              <div className="mb-5 grid grid-cols-2 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("password");
                    setError(null);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    mode === "password"
                      ? "bg-[var(--card)] text-[var(--text)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  Email va Parol
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("passcode");
                    setError(null);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    mode === "passcode"
                      ? "bg-[var(--card)] text-[var(--text)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  Maxsus kalit
                </button>
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-500"
              >
                <LummeoIcon name="alert" className="size-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            ) : null}

            <form onSubmit={submitLogin} className="space-y-4">
              {mode === "password" ? (
                <>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-[var(--muted)]">
                      Admin Email
                    </span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@lummeo.uz"
                      className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] outline-none focus:border-indigo-500"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-[var(--muted)]">
                      Parol
                    </span>
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] outline-none focus:border-indigo-500"
                    />
                  </label>
                </>
              ) : (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold text-[var(--muted)]">
                    Admin kirish kaliti (ADMIN_ACCESS_CODE)
                  </span>
                  <input
                    type="password"
                    required
                    minLength={4}
                    autoComplete="one-time-code"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder="Maxfiy admin kalitini kiriting"
                    className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] outline-none focus:border-indigo-500"
                  />
                </label>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ds-blue)] px-5 text-sm font-bold text-[var(--ds-onBlue)] shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                {busy ? "Tekshirilmoqda..." : "Admin panelga kirish"}
                <LummeoIcon name="arrowRight" className="size-4" />
              </button>
            </form>

            <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--bg)]/60 p-3.5 text-xs text-[var(--muted)] leading-relaxed">
              Eslatma: Admin huquqi Supabase{" "}
              <code className="rounded bg-[var(--card)] px-1 py-0.5 font-mono text-[11px]">
                users.role = admin
              </code>
              ,{" "}
              <code className="rounded bg-[var(--card)] px-1 py-0.5 font-mono text-[11px]">
                ADMIN_EMAILS
              </code>{" "}
              yoki{" "}
              <code className="rounded bg-[var(--card)] px-1 py-0.5 font-mono text-[11px]">
                ADMIN_ACCESS_CODE
              </code>{" "}
              orqali boshqariladi.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
