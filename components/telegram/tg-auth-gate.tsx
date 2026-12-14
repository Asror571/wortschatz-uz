"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/design/brand";
import { LumiMascot, LummeoCard, LummeoIcon } from "@/components/lummeo";

export function TgAuthGate() {
  const [phase, setPhase] = useState<"checking" | "telegram_failed" | "login_required">(
    "checking",
  );

  useEffect(() => {
    const syncMode = () => {
      const hasInitData = Boolean(window.Telegram?.WebApp?.initData);
      setPhase((prev) =>
        prev === "telegram_failed"
          ? "telegram_failed"
          : hasInitData
            ? "checking"
            : "login_required",
      );
    };

    const onFailed = () => setPhase("telegram_failed");
    const timer = window.setTimeout(syncMode, 150);
    window.addEventListener("lummeo:tma-auth-failed", onFailed);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("lummeo:tma-auth-failed", onFailed);
    };
  }, []);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--lm-bg)] px-4 py-10 text-[var(--lm-ink)]">
      <LummeoCard padding="lg" className="w-full max-w-md space-y-5 text-center">
        <div className="flex items-center justify-center gap-2.5">
          <BrandMark className="h-9 w-9" />
          <span className="font-display text-2xl font-extrabold tracking-tight">
            lummeo
          </span>
        </div>

        <div className="flex justify-center">
          <LumiMascot
            pose={phase === "checking" ? "wave" : "think"}
            size={84}
          />
        </div>

        {phase === "checking" ? (
          <div className="space-y-2" role="status" aria-live="polite">
            <h1 className="font-display text-xl font-extrabold">
              Telegram orqali kirilmoqda...
            </h1>
            <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
              Hisobingiz tekshirilgach, asosiy o‘quv paneli ochiladi.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-extrabold">
                {phase === "telegram_failed"
                  ? "Telegram tasdiqlashida xatolik yuz berdi"
                  : "Darslarni ochish uchun hisobga kiring"}
              </h1>
              <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                Kurslar, lug‘at va progressdan foydalanish uchun tizimga kiring
                yoki bepul ro‘yxatdan o‘ting.
              </p>
            </div>
            <div className="grid gap-2.5">
              <Link
                href="/login?next=%2Ftg"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[18px] bg-[var(--lm-primary)] px-5 text-sm font-bold text-[var(--lm-on-primary)] shadow-[var(--lm-glow-primary)] hover:bg-[var(--lm-primary-hover)]"
              >
                <LummeoIcon name="user" className="size-4" />
                Hisobga kirish
              </Link>
              <Link
                href="/register?next=%2Ftg"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[18px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-5 text-sm font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
              >
                Ro‘yxatdan o‘tish
                <LummeoIcon name="arrowRight" className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </LummeoCard>
    </div>
  );
}
