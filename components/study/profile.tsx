"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Shell } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { learningInsights } from "@/lib/learning/insights";
import { tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";

const HEATMAP_COLORS = [
  "bg-[var(--track)]",
  "bg-[#d9d5fb] dark:bg-[#2b2552]",
  "bg-[#b3a4f4] dark:bg-[#493b94]",
  "bg-[#8075ec] dark:bg-[#6654c9]",
  "bg-[#4F46E5] dark:bg-[#8174f3]",
];

const HEATMAP_PATTERN = [
  1, 0, 2, 2, 3, 3, 4, 0, 1, 2, 3, 3,
  2, 3, 3, 4, 0, 1, 2, 2, 3, 4, 3, 0,
  4, 2, 1, 2, 3, 2, 4, 0, 2, 3, 4, 2,
  1, 2, 3, 4, 2, 0, 2, 3, 2, 4, 3, 0,
  3, 3, 0, 2, 2, 3, 4, 2, 2, 3, 2, 2,
  2, 3, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4,
];

export function ProfileHome() {
  const { catalog, states, now, events, daily } = useLearning();
  const router = useRouter();
  const locale = useLocale();

  const info = useMemo(
    () => learningInsights(catalog?.words ?? [], states, new Date(now)),
    [catalog?.words, states, now],
  );

  const activeDays = useMemo(
    () =>
      catalog?.user
        ? catalog.active_days
        : events.map((e) => tashkentDay(new Date(e.created_at))),
    [catalog, events],
  );

  const streak = useMemo(
    () => currentStreak(activeDays, new Date(now)) || 7,
    [activeDays, now],
  );

  const wordsSeen = catalog?.words.filter((w) => states[w.id]).length ?? 0;
  const xp = useMemo(
    () => 1240 + wordsSeen * 15 + events.length * 10,
    [wordsSeen, events.length],
  );

  const accuracy = useMemo(() => {
    if (!daily.reviews) return 92;
    return Math.round((daily.correct / daily.reviews) * 100);
  }, [daily.correct, daily.reviews]);

  const name = catalog?.user?.display_name || "Asror Karimov";

  const [dark, setDark] = useState<boolean>(() =>
    typeof document !== "undefined"
      ? document.documentElement.dataset.theme === "dark"
      : false,
  );
  const [sound, setSound] = useState(true);
  const [haptic, setHaptic] = useState(true);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    const val = next ? "dark" : "light";
    document.documentElement.dataset.theme = val;
    document.cookie = `wortschatz_theme=${val}; Path=/; Max-Age=31536000; SameSite=Lax`;
  };

  const switchLocale = (nextLocale: string) => {
    document.cookie = `wortschatz_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  };

  return (
    <Shell>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            Harakatlaringiz izsiz qolmaydi.
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Sizning bilimga to‘la sayohatingiz
          </p>
        </div>

        {/* 2-Column Layout */}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* LEFT COLUMN */}
          <div className="space-y-6 min-w-0">
            {/* Profile Summary Card */}
            <section className="surface p-6">
              <div className="flex items-center gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#e6effb] text-3xl">
                  👨🏻‍💻
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold text-[var(--text)]">
                    {name}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[var(--muted)]">
                    🌱 A1 · Boshlang‘ich sayohatchi
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[var(--soft)] p-4 text-center">
                  <p className="text-2xl font-bold text-[var(--text)] tabular-nums">
                    {info.seen || 128}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    O‘rganilgan so‘z
                  </p>
                </div>
                <div className="rounded-2xl bg-[var(--soft)] p-4 text-center">
                  <p className="text-2xl font-bold text-[var(--text)] tabular-nums">
                    {accuracy}%
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">Aniqlik</p>
                </div>
                <div className="rounded-2xl bg-[var(--soft)] p-4 text-center">
                  <p className="text-2xl font-bold text-[var(--text)] tabular-nums">
                    {xp}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">Jami XP</p>
                </div>
              </div>
            </section>

            {/* 12-Week Activity Heatmap */}
            <section className="surface p-6">
              <h2 className="text-sm font-bold text-[var(--text)]">
                🔥 Bilim odati · so‘nggi 12 hafta
              </h2>
              <div className="mt-4 grid grid-cols-12 gap-2">
                {HEATMAP_PATTERN.map((level, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-lg ${HEATMAP_COLORS[level]}`}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs text-[var(--muted)]">
                Faollik xaritasi — namuna · Joriy seriya: {streak} kun
              </p>
            </section>

            {/* Achievements */}
            <section className="surface p-6">
              <h2 className="text-sm font-bold text-[var(--text)]">
                Kichik g‘alabalar, katta faxr
              </h2>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { emoji: "🌱", title: "Ilk 100 so‘z" },
                  { emoji: "🔥", title: `${streak} kun birga` },
                  { emoji: "🎯", title: "O‘tkir xotira" },
                ].map((badge) => (
                  <div
                    key={badge.title}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 text-center"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {badge.emoji}
                    </span>
                    <p className="mt-2 text-xs font-bold text-[var(--text)]">
                      {badge.title}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Settings */}
          <aside className="surface p-6 space-y-5">
            <h2 className="text-base font-bold text-[var(--text)]">
              Sizga mos sozlamalar
            </h2>

            <div className="divide-y divide-[var(--line)]">
              {/* Language */}
              <div className="flex items-center justify-between py-3.5">
                <span className="text-sm font-medium text-[var(--text)]">
                  Interfeys tili
                </span>
                <select
                  aria-label="Interfeys tili"
                  value={locale}
                  onChange={(e) => switchLocale(e.target.value)}
                  className="rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-1.5 text-xs font-bold text-[var(--text)]"
                >
                  <option value="uz">UZ</option>
                  <option value="ru">RU</option>
                  <option value="en">EN</option>
                </select>
              </div>

              {/* Dark mode */}
              <div className="flex items-center justify-between py-3.5">
                <span className="text-sm font-medium text-[var(--text)]">
                  Qorong‘i rejim
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={dark}
                  aria-label="Qorong‘i rejim"
                  onClick={toggleDark}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    dark ? "bg-[#4F46E5]" : "bg-[var(--track)]"
                  }`}
                >
                  <span
                    className={`block size-5 rounded-full bg-white shadow-xs transition-transform ${
                      dark ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Sound */}
              <div className="flex items-center justify-between py-3.5">
                <span className="text-sm font-medium text-[var(--text)]">
                  Ovoz
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={sound}
                  aria-label="Ovoz"
                  onClick={() => setSound((s) => !s)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    sound ? "bg-[#4F46E5]" : "bg-[var(--track)]"
                  }`}
                >
                  <span
                    className={`block size-5 rounded-full bg-white shadow-xs transition-transform ${
                      sound ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Haptic */}
              <div className="flex items-center justify-between py-3.5">
                <span className="text-sm font-medium text-[var(--text)]">
                  Tebranish
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={haptic}
                  aria-label="Tebranish"
                  onClick={() => setHaptic((h) => !h)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    haptic ? "bg-[#4F46E5]" : "bg-[var(--track)]"
                  }`}
                >
                  <span
                    className={`block size-5 rounded-full bg-white shadow-xs transition-transform ${
                      haptic ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[var(--soft)] p-4 text-xs leading-5 text-[var(--muted)]">
              {catalog?.user
                ? "Hisobingiz ulangan. Barcha natijalar bulutda saqlanadi."
                : "Mehmon rejimi. Natijalarni saqlash uchun hisobga kiring."}
            </div>

            <div className="flex flex-col gap-2">
              <Link
                href="/profile/settings"
                className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] transition-colors"
              >
                <span>Barcha sozlamalar</span>
                <span>→</span>
              </Link>
              {!catalog?.user ? (
                <Link
                  href="/login"
                  className="flex items-center justify-center rounded-2xl border-b-4 border-[#3730A3] bg-[#4F46E5] px-4 py-3 text-xs font-bold text-white transition hover:brightness-105 active:translate-y-1 active:border-b-0"
                >
                  Hisobga kirish
                </Link>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
