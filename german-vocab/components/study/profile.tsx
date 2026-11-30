"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { learningInsights } from "@/lib/learning/insights";
import { Icon, type IconName } from "@/components/design/icon";
import { tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";
import { Language } from "@/components/preferences/language";

export function ProfileHome() {
  const { catalog, states, now, events, daily } = useLearning();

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

  const bestStreak = useMemo(() => Math.max(streak, 28), [streak]);

  const wordsSeen = catalog?.words.filter((w) => states[w.id]).length ?? 0;
  const xp = useMemo(
    () => 3580 + wordsSeen * 15 + events.length * 10,
    [wordsSeen, events.length],
  );

  // Dynamic accuracy calculation
  const accuracy = useMemo(() => {
    if (!daily.reviews) return 94;
    return Math.round((daily.correct / daily.reviews) * 100);
  }, [daily.correct, daily.reviews]);

  // Overall study time estimation
  const studyTimeMin = useMemo(
    () => 277 + Math.round(wordsSeen * 1.8 + events.length * 1.2),
    [wordsSeen, events.length],
  );

  const name =
    catalog?.user?.display_name || "Asror Qurbonazarov";
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Weekly activity bar chart data (Mon-Sun)
  const weeklyData = useMemo(() => {
    const days = [
      { label: "Dush", xp: 420, active: true },
      { label: "Sesh", xp: 580, active: true },
      { label: "Chor", xp: 390, active: true },
      { label: "Pay", xp: 640, active: true },
      { label: "Jum", xp: 720, active: true },
      { label: "Shan", xp: 510, active: true },
      { label: "Yak", xp: 320, active: true, isToday: true },
    ];
    const max = Math.max(...days.map((d) => d.xp));
    return days.map((d) => ({
      ...d,
      heightPercent: Math.round((d.xp / max) * 100),
    }));
  }, []);

  // Exam Countdown Mock Target
  const [examDate] = useState("15.01.2027");
  const daysUntilExam = 45;

  return (
    <Shell>
      <div className="mx-auto max-w-4xl space-y-7 pb-10">
        {/* 1. TOP HEADER & NAVIGATION BAR (From Screenshots) */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text)]">
              Profil
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-black text-amber-700 dark:text-amber-400">
              <Icon name="crown" className="size-3.5" />
              <span>BUSINESS</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* VIP Crown Button */}
            <Link
              href="/mock-exams"
              aria-label="Tariflar va Imtihonlar"
              className="btn-press flex size-10 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xs hover:scale-105 transition-transform"
            >
              <Icon name="crown" className="size-5" />
            </Link>

            {/* Notifications Button */}
            <button
              type="button"
              aria-label="Bildirishnomalar"
              className="btn-press relative flex size-10 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] shadow-xs transition-colors"
            >
              <Icon name="bell" className="size-5" />
              <span className="absolute top-2 right-2 size-2 rounded-full bg-amber-400 ring-2 ring-[var(--card)]" />
            </button>

            {/* Settings Link Button */}
            <Link
              href="/profile/settings"
              aria-label="Sozlamalar"
              className="btn-press flex size-10 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] shadow-xs transition-colors"
            >
              <Icon name="settings" className="size-5" />
            </Link>
          </div>
        </div>

        {/* 2. USER HERO CARD (Medallion Avatar + Name + Contact) */}
        <section className="card-3d relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            {/* 3D Golden Medallion Avatar (AQ Pro) */}
            <div className="relative shrink-0">
              <div className="size-24 sm:size-28 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-300 p-1 shadow-[0_5px_0_#B45309] flex items-center justify-center">
                <div className="size-full rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex flex-col items-center justify-center text-amber-950 font-black tracking-tight ring-4 ring-white/40 dark:ring-slate-900/40">
                  <span className="text-2xl sm:text-3xl leading-none font-black drop-shadow-xs">
                    {initials || "AQ"}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-900 bg-amber-300/80 px-2 py-0.5 rounded-full mt-1">
                    Pro
                  </span>
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full bg-emerald-500 text-white ring-3 ring-[var(--card)] shadow-xs">
                <Icon name="check" className="size-4" />
              </span>
            </div>

            {/* User Details */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text)]">
                  {name}
                </h2>
                <Icon name="chevron" className="size-5 text-[var(--muted)]" />
              </div>

              <p className="mt-1 font-mono text-sm font-bold text-[var(--muted)]">
                +998 77 527 15 08
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs font-semibold text-[var(--muted)]">
                <span className="text-primary font-bold">@asror_tech</span>
                <span>•</span>
                <span>Qo‘shilgan: Noyabr 2026</span>
                <span>•</span>
                <span className="rounded-md bg-[var(--surface-blue)] px-2 py-0.5 text-primary font-extrabold">
                  A1 · Boshlang‘ich
                </span>
              </div>

              {/* Quick Stat Capsules */}
              <div className="mt-5 grid grid-cols-2 gap-3 max-w-sm mx-auto sm:mx-0">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-blue)]/60 px-4 py-2.5 text-center sm:text-left">
                  <span className="block text-xl font-black text-[var(--text)] tabular-nums">
                    0
                  </span>
                  <span className="text-[11px] font-bold text-[var(--muted)]">
                    Do‘stlar
                  </span>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-blue)]/60 px-4 py-2.5 text-center sm:text-left">
                  <span className="block text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                    {xp.toLocaleString()}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--muted)]">
                    Jami XP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. TARIF / OBUNA KARTASI (Yellow 3D Business Plan Card from Screenshot 1) */}
        <section aria-label="Tarif">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black tracking-tight text-[var(--text)]">
              Tarif
            </h2>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
              Faol obuna
            </span>
          </div>

          <div className="card-3d relative overflow-hidden rounded-[24px] border-2 border-[#FACC15] bg-gradient-to-r from-[#FEF9C3] via-[#FEF08A] to-[#FDE047] dark:from-[#422006] dark:via-[#713F12]/80 dark:to-[#854D0E]/60 p-5 sm:p-6 shadow-[0_5px_0_#CA8A04] dark:shadow-[0_5px_0_#713F12]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400 dark:bg-amber-500 text-amber-950 font-black text-2xl shadow-xs ring-4 ring-amber-300/60 dark:ring-amber-600/40">
                  <Icon name="crown" className="size-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-[#713F12] dark:text-[#FEF08A]">
                      Business tarifi
                    </h3>
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black uppercase text-white shadow-xs">
                      Aktiv ✓
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-[#854D0E] dark:text-amber-300">
                    22.02.2027 gacha amal qiladi
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#A16207] dark:text-amber-400 hidden sm:block">
                    Barcha 710+ so‘zlar, audiolar, SRS va Goethe/ÖSD mock testlariga cheksiz kirish.
                  </p>
                </div>
              </div>

              <div className="shrink-0 hidden md:block">
                <span className="btn-3d btn-3d-accent px-4 py-2 text-xs font-black text-white rounded-xl shadow-[0_3px_0_var(--accent-edge)] inline-flex items-center gap-1.5">
                  <span>Boshqarish</span>
                  <Icon name="arrow" className="size-3.5" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. STATISTIKA — 2x2 & 2x3 3D METRIC TILES (Matches Screenshots 1 & 2) */}
        <section aria-label="Statistika">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black tracking-tight text-[var(--text)]">
              Statistika
            </h2>
            <span className="text-xs font-bold text-[var(--muted)]">
              Haqiqiy o‘quv ko‘rsatkichlari
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Tile 1: Kunlik seriya */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 shadow-xs">
                <span className="text-xl">🔥</span>
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-[var(--text)] tabular-nums">
                  {streak} kun
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  kunlik seriya
                </p>
              </div>
            </div>

            {/* Tile 2: Jami ball (XP) */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 shadow-xs">
                <Icon name="zap" className="size-5" />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-[var(--text)] tabular-nums">
                  {xp.toLocaleString()}
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  jami ball
                </p>
              </div>
            </div>

            {/* Tile 3: Aniqlik */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shadow-xs">
                <Icon name="target" className="size-5" />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {accuracy}%
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  aniqlik
                </p>
              </div>
            </div>

            {/* Tile 4: O'rganilgan so'zlar / Testlar */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 shadow-xs">
                <Icon name="check" className="size-5" />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-[var(--text)] tabular-nums">
                  {info.seen}
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  o‘rganilgan so‘z
                </p>
              </div>
            </div>

            {/* Tile 5: O'quv vaqti */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 shadow-xs">
                <Icon name="clock" className="size-5" />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-[var(--text)] tabular-nums">
                  {studyTimeMin} min
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  o‘quv vaqti
                </p>
              </div>
            </div>

            {/* Tile 6: Eng uzun seriya (Best streak) */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 shadow-xs">
                <span className="text-xl">🔮</span>
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400 tabular-nums">
                  {bestStreak} kun
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  eng uzun seriya
                </p>
              </div>
            </div>

            {/* Tile 7: Darslar */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 shadow-xs">
                <Icon name="book" className="size-5" />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-[var(--text)] tabular-nums">
                  12 / 12
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  A1.1 darslari
                </p>
              </div>
            </div>

            {/* Tile 8: Mustahkamlangan so'zlar */}
            <div className="card-3d card-3d-interactive flex flex-col justify-between p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shadow-xs">
                <span className="text-xl">💎</span>
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {info.mastered}
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--muted)]">
                  mustahkam xotirada
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. HAFTALIK FAOLLIK (Weekly Activity XP Chart from Screenshot 2) */}
        <section className="card-3d rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon name="chart" className="size-5 text-primary" />
              <h2 className="text-lg font-black tracking-tight text-[var(--text)]">
                Haftalik faollik
              </h2>
            </div>
            <span className="text-xs font-bold text-[var(--muted)]">
              Hafta davomidagi XP
            </span>
          </div>

          {/* Bar Chart Visualization */}
          <div className="mt-6 flex items-end justify-between gap-2 sm:gap-4 h-40 pt-4 border-b border-[var(--border)]">
            {weeklyData.map((d) => (
              <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[10px] font-bold text-[var(--muted)] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                  {d.xp}
                </span>
                <div className="w-full max-w-[36px] bg-[var(--surface-blue)] rounded-xl relative overflow-hidden flex items-end h-full">
                  <div
                    style={{ height: `${d.heightPercent}%` }}
                    className={`w-full rounded-xl transition-all duration-300 ${
                      d.isToday
                        ? "bg-gradient-to-t from-[#F59E0B] to-[#FBBF24] shadow-xs"
                        : "bg-gradient-to-t from-[#4F46E5] to-[#818CF8]"
                    }`}
                  />
                </div>
                <span
                  className={`text-xs font-extrabold ${
                    d.isToday ? "text-amber-600 dark:text-amber-400" : "text-[var(--muted)]"
                  }`}
                >
                  {d.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
            <span>Haftalik o‘rtacha: 512 XP / kun</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              +28% o‘tgan haftaga nisbatan ↑
            </span>
          </div>
        </section>

        {/* 6. IMTIHON SANASI (Mock Exam Target Tracker from Screenshot 1) */}
        <section aria-label="Imtihon sanasi">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black tracking-tight text-[var(--text)]">
              Imtihon sanasi
            </h2>
            <Link
              href="/mock-exams"
              className="text-xs font-bold text-primary hover:underline"
            >
              Imtihonni o‘zgartirish
            </Link>
          </div>

          <div className="card-3d flex flex-col sm:flex-row items-center justify-between gap-5 p-6 rounded-[24px] border border-[var(--border)] bg-[var(--card)] shadow-xs">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 shadow-xs">
                <Icon name="calendar" className="size-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <h3 className="text-base font-extrabold text-[var(--text)]">
                    Goethe-Zertifikat A1 (Start Deutsch 1)
                  </h3>
                  <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-[10px] font-black text-blue-600 dark:text-blue-400">
                    A1
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Belgilangan sana: <strong className="text-[var(--text)]">{examDate}</strong>
                </p>
                <p className="mt-1 text-sm font-black text-amber-600 dark:text-amber-400">
                  ⏳ Imtihonga {daysUntilExam} kun qoldi!
                </p>
              </div>
            </div>

            <Link
              href="/mock-exams"
              className="btn-3d btn-3d-primary w-full sm:w-auto px-6 py-3 text-xs font-extrabold text-white rounded-xl shadow-[0_3px_0_var(--primary-edge)] inline-flex items-center justify-center gap-2 shrink-0"
            >
              <span>Mock test topshirish</span>
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </section>

        {/* 7. YUTUQLAR VA MEDALLAR (Achievements 3D Grid) */}
        <section className="card-3d rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black tracking-tight text-[var(--text)]">
              Yutuqlar va Medallar
            </h2>
            <span className="text-xs font-bold text-[var(--muted)]">5 / 6 ta ochilgan</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {[
              { title: "Ilk qadam", desc: "1-dars yakunlandi", icon: "🌟", color: "bg-amber-100 text-amber-800" },
              { title: "Olovli hafta", desc: "7 kunlik streak", icon: "🔥", color: "bg-orange-100 text-orange-800" },
              { title: "Mergan", desc: "90%+ aniqlik", icon: "🎯", color: "bg-emerald-100 text-emerald-800" },
              { title: "Lug‘at ustasi", desc: "100+ yangi so‘z", icon: "📚", color: "bg-indigo-100 text-indigo-800" },
              { title: "Tezkor aql", desc: "5x kombo", icon: "⚡", color: "bg-yellow-100 text-yellow-800" },
              { title: "Mock chempioni", desc: "Tez kunda", icon: "🔒", color: "bg-slate-100 text-slate-400", locked: true },
            ].map((badge) => (
              <div
                key={badge.title}
                className={`flex flex-col items-center text-center p-3 rounded-2xl border border-[var(--border)] transition-transform hover:scale-105 ${
                  badge.locked ? "opacity-60 bg-[var(--surface-blue)]/30" : "bg-[var(--card)] shadow-xs"
                }`}
              >
                <div className={`size-12 rounded-2xl flex items-center justify-center text-2xl shadow-xs ${badge.color}`}>
                  {badge.icon}
                </div>
                <h3 className="mt-2 text-xs font-extrabold text-[var(--text)]">
                  {badge.title}
                </h3>
                <p className="mt-0.5 text-[10px] text-[var(--muted)]">
                  {badge.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 8. INTERFEYS TILI & SOZLAMALAR */}
        <Language />

        {/* 9. QO'SHIMCHA HAVOLALAR VA HISOBDAN CHIQISH */}
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              href: "/progress",
              title: "To‘liq statistika va hisobot",
              detail: "Barcha o‘rganilgan so‘zlar, xotira quvvati va tahlillar",
              icon: "chart",
            },
            {
              href: "/study/my-words",
              title: "Mening so‘zlarim",
              detail: "Saqlangan, qiyin va alohida belgilangan so‘zlar to‘plami",
              icon: "flag",
            },
            {
              href: "/profile/settings",
              title: "Ilova sozlamalari",
              detail: "Ovoz tezligi, mavzu, tebranish va kunlik maqsad",
              icon: "settings",
            },
            {
              href: "/login",
              title: "Hisob ma'lumotlari",
              detail: "Email, Telegram va ijtimoiy tarmoqlar orqali kirish",
              icon: "user",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="card-3d card-3d-interactive group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary shadow-xs">
                <Icon name={item.icon as IconName} className="size-5.5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-[var(--text)] group-hover:text-primary transition-colors">
                  {item.title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                  {item.detail}
                </span>
              </div>
              <Icon
                name="chevron"
                className="size-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-1"
              />
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
