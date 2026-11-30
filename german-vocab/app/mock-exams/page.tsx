"use client";
import { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { playSuccessChime, playTactileClick, triggerHaptic } from "@/lib/ui/feedback";
import { fireConfetti } from "@/lib/ui/confetti";

export default function MockExamsPage() {
  const [contact, setContact] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    playSuccessChime();
    playTactileClick();
    triggerHaptic();
    fireConfetti();
    setSubmitted(true);
  };

  return (
    <Shell>
      <div className="mx-auto max-w-4xl space-y-8 py-2">
        {/* Breadcrumb Header */}
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-amber-500 animate-ping" />
            <p className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              • XALQARO STANDARTLAR · KELAJAKDAGI BOSQICH
            </p>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-[var(--text)]">
            Goethe / ÖSD / telc Mock Imtihonlari 🔒
          </h1>
          <p className="mt-2 text-sm sm:text-base leading-6 text-[var(--muted)]">
            Germaniya va Avstriya vizasi, universitetga kirish yoki ishga joylashish uchun xalqaro til imtihonlariga to‘liq tayyorgarlik markazi.
          </p>
        </div>

        {/* Hero Teaser Banner */}
        <section className="relative overflow-hidden rounded-[28px] border border-amber-300/60 dark:border-amber-700/40 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-black text-amber-700 dark:text-amber-300">
                <span>🔒</span>
                <span>TEZ KUNDA ISHGA TUSHIRILADI</span>
              </div>
              <h2 className="mt-4 text-2xl sm:text-3xl font-black tracking-tight text-[var(--text)]">
                Haqiqiy imtihon muhiti va avtomatik baholash
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Vaqt nazorati, haqiqiy audiolar, namunaviy xatlar va sun&apos;iy intellekt orqali og&apos;zaki nutq tahlili.
              </p>
            </div>

            {/* Exam Badges */}
            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
              <span className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-black shadow-xs">
                🇩🇪 Goethe A1 / A2
              </span>
              <span className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-black shadow-xs">
                🇦🇹 ÖSD Zertifikat
              </span>
              <span className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-black shadow-xs">
                🇪🇺 telc Deutsch
              </span>
            </div>
          </div>

          {/* Waitlist Form */}
          <div className="mt-8 border-t border-[var(--border)] pt-6">
            {submitted ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                <span className="text-2xl">🎉</span>
                <h3 className="mt-2 text-base font-extrabold text-emerald-700 dark:text-emerald-300">
                  Rahmat! Ro‘yxatga qo‘shildingiz
                </h3>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Mock imtihonlar platformaga qo‘shilishi bilan sizga birinchilardan bo‘lib xabar yuboramiz.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg">
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email yoki Telegram username (masalan: @username)"
                  className="h-12 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--text)] placeholder:text-[var(--muted)] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
                />
                <button
                  type="submit"
                  className="btn-3d btn-3d-accent min-h-12 px-6 text-sm font-extrabold text-white rounded-2xl shadow-[0_4px_0_var(--accent-edge)] shrink-0 inline-flex items-center justify-center gap-2"
                >
                  <span>Xabar bering</span>
                  <Icon name="bell" className="size-4" />
                </button>
              </form>
            )}
          </div>
        </section>

        {/* 4 Imtihon Modullari Strukturasi */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black tracking-tight text-[var(--text)]">
              Imtihon modullari (Modelle)
            </h2>
            <span className="text-xs font-semibold text-[var(--muted)]">
              4 ta asosiy qism
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* 1. Lesen */}
            <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 font-black text-lg shadow-xs">
                  📖
                </div>
                <span className="rounded-full bg-[var(--surface-blue)] px-2.5 py-0.5 text-[10px] font-black text-primary">
                  25 ball · 25 daqiqa
                </span>
              </div>
              <h3 className="mt-4 text-lg font-black text-[var(--text)]">
                Lesen (O‘qib tushunish)
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                3 qismdan iborat topshiriqlar: qisqa xatlar, e&apos;lonlar, jadval va ko‘rsatmalarni o‘qib to‘g‘ri/noto‘g‘ri (Richtig/Falsch) yoki test savollariga javob berish.
              </p>
            </div>

            {/* 2. Hören */}
            <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black text-lg shadow-xs">
                  🎧
                </div>
                <span className="rounded-full bg-[var(--surface-blue)] px-2.5 py-0.5 text-[10px] font-black text-primary">
                  25 ball · 20 daqiqa
                </span>
              </div>
              <h3 className="mt-4 text-lg font-black text-[var(--text)]">
                Hören (Tinglab tushunish)
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                Kundalik dialoglar, vokzal va aeroport e&apos;lonlari, telefon xabarlari asosida eshitib to‘g‘ri javobni belgilash.
              </p>
            </div>

            {/* 3. Schreiben */}
            <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-black text-lg shadow-xs">
                  ✍️
                </div>
                <span className="rounded-full bg-[var(--surface-blue)] px-2.5 py-0.5 text-[10px] font-black text-primary">
                  25 ball · 20 daqiqa
                </span>
              </div>
              <h3 className="mt-4 text-lg font-black text-[var(--text)]">
                Schreiben (Yozma nutq)
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                Haqiqiy anketani to‘ldirish va berilgan mavzu bo‘yicha 30–40 so‘zdan iborat qisqa rasmiy yoki norasmiy xat yozish.
              </p>
            </div>

            {/* 4. Sprechen */}
            <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 font-black text-lg shadow-xs">
                  🗣️
                </div>
                <span className="rounded-full bg-[var(--surface-blue)] px-2.5 py-0.5 text-[10px] font-black text-primary">
                  25 ball · 15 daqiqa
                </span>
              </div>
              <h3 className="mt-4 text-lg font-black text-[var(--text)]">
                Sprechen (Og‘zaki nutq)
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                O‘zini batafsil tanishtirish, rasmlar bo‘yicha savol-javob qilish va iltimos/talab bildirish mashqlari.
              </p>
            </div>
          </div>
        </section>

        {/* Action Button Back to Study */}
        <div className="pt-2 flex justify-start">
          <Link
            href="/study"
            className="btn-3d btn-3d-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-extrabold text-white rounded-2xl shadow-[0_4px_0_var(--primary-edge)]"
          >
            <Icon name="arrow" className="size-4 rotate-180" />
            <span>O‘rganish bo‘limiga qaytish</span>
          </Link>
        </div>
      </div>
    </Shell>
  );
}
