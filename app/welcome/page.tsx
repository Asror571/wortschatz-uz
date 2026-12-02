"use client";
import Link from "next/link";
import { LummeoHeroGraphic, BrandLogo } from "@/components/design/brand";
import { Icon } from "@/components/design/icon";

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between">
      {/* Top Header */}
      <header className="border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-md px-4 sm:px-8 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="size-10 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center font-black text-lg shadow-[0_3px_0_#3730A3]">
              W.
            </div>
            <span className="text-xl font-black tracking-tight text-[var(--text)]">
              wortschatz.uz
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              Kirish
            </Link>
            <Link
              href="/onboarding"
              className="btn-3d btn-3d-accent px-5 py-2.5 text-xs font-black text-white rounded-xl shadow-[0_3px_0_var(--accent-edge)] inline-flex items-center gap-2"
            >
              <span>Boshlash</span>
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero Content */}
      <main className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-20 flex-1 flex flex-col justify-center">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left Text & CTA */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/60 dark:border-indigo-900/40 bg-indigo-500/10 px-3.5 py-1 text-xs font-black text-[#4F46E5] dark:text-indigo-400">
              <span className="size-2 rounded-full bg-[#4F46E5] animate-ping" />
              <span>O‘ZBEKISTON NEMIS TILI O‘RGANUVCHILARI UCHUN</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-[var(--text)]">
              Nemis tili so‘zlarini{" "}
              <span className="text-[#4F46E5] dark:text-indigo-400">
                xatosiz va o‘yin kabi
              </span>{" "}
              yodlang.
            </h1>

            <p className="text-base sm:text-lg text-[var(--muted)] leading-relaxed max-w-xl">
              <strong className="text-[var(--text)]">der</strong> (ko‘k),{" "}
              <strong className="text-[var(--text)]">die</strong> (qizil),{" "}
              <strong className="text-[var(--text)]">das</strong> (yashil) artikllarini ranglar bilan eslab qoling. Ilmiy asoslangan oraliqli takrorlash (SRS SM-2) bilan har kuni bor-yo‘g‘i 5 daqiqada doimiy natijaga erishing.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/onboarding"
                className="btn-3d btn-3d-accent min-h-14 px-8 text-base font-black text-white rounded-2xl shadow-[0_5px_0_var(--accent-edge)] inline-flex items-center gap-3"
              >
                <span>Bepul boshlash</span>
                <Icon name="arrow" className="size-5" />
              </Link>
              <Link
                href="/study"
                className="btn-3d btn-3d-primary min-h-14 px-7 text-base font-extrabold text-white rounded-2xl shadow-[0_5px_0_var(--primary-edge)] inline-flex items-center gap-2"
              >
                <span>Darslarni ko‘rish</span>
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-4 text-xs font-bold text-[var(--muted)]">
              <span className="flex items-center gap-1.5">
                <Icon name="check" className="size-4 text-emerald-500" />
                710+ tanlangan so‘z
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="check" className="size-4 text-emerald-500" />
                A1 / A2 standartlari
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="check" className="size-4 text-emerald-500" />
                Ovozli talaffuz
              </span>
            </div>
          </div>

          {/* Right Mascot Hero Card */}
          <div className="flex justify-center">
            <div className="relative w-full max-w-md rounded-[32px] border border-[#DDD6FE] dark:border-indigo-900/50 bg-gradient-to-br from-[#EEECFB] via-[#F4F1FD] to-[#EDE9FE] dark:from-[#1E1B4B]/60 dark:via-[#1E1B4B]/30 dark:to-[#151B33] p-8 sm:p-12 shadow-lg flex flex-col items-center text-center">
              <LummeoHeroGraphic className="w-56 h-56 sm:w-64 sm:h-64" />
              
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#3B82F6] text-white text-xs font-black shadow-xs">der</span>
                  <span className="px-3 py-1 rounded-full bg-[#F43F5E] text-white text-xs font-black shadow-xs">die</span>
                  <span className="px-3 py-1 rounded-full bg-[#22C55E] text-white text-xs font-black shadow-xs">das</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  3 Rangli Artikllar Tizimi
                </h3>
                <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                  Ranglar vizual xotirani kuchaytiradi va artikllarni tabiiy ravishda esda qolishini ta&apos;minlaydi.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Feature Highlights */}
        <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
            <div className="size-11 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl shadow-xs">
              🎯
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[var(--text)]">
              Aniq Kunlik Maqsad
            </h3>
            <p className="mt-1.5 text-xs text-[var(--muted)] leading-5">
              Kichik qadamlar bilan har kuni 10–20 ta yangi so‘z o‘rganing va ketma-ketlikni saqlang.
            </p>
          </div>

          <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
            <div className="size-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xl shadow-xs">
              🧠
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[var(--text)]">
              Spaced Repetition (SRS)
            </h3>
            <p className="mt-1.5 text-xs text-[var(--muted)] leading-5">
              So‘zlar xotiradan o‘chmasligi uchun algoritmlar o‘z vaqtida qayta takrorlashni eslatadi.
            </p>
          </div>

          <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
            <div className="size-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl shadow-xs">
              🎮
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[var(--text)]">
              O‘yinlar Laboratoriyasi
            </h3>
            <p className="mt-1.5 text-xs text-[var(--muted)] leading-5">
              Rasmni topish, juftliklar, yozib mashq qilish va xatolar ustaxonasi orqali zavqli o‘rganish.
            </p>
          </div>

          <div className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
            <div className="size-11 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center text-xl shadow-xs">
              🏆
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[var(--text)]">
              Mock Imtihonlar (Tez kunda)
            </h3>
            <p className="mt-1.5 text-xs text-[var(--muted)] leading-5">
              Goethe-Zertifikat, ÖSD va telc imtihonlariga to‘liq tayyorlanish imkoniyati.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--card)] px-4 sm:px-8 py-6 text-center text-xs text-[var(--muted)]">
        <div className="mb-2 flex justify-center">
          <BrandLogo compact />
        </div>
        <p>© 2026 Lummeo. Barcha huquqlar himoyalangan.</p>
      </footer>
    </div>
  );
}
