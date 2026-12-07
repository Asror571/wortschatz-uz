"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { useLearning } from "@/components/learning/provider";
import { Shell } from "@/components/learning/shell";
import { PhoneOtpAuth } from "@/components/learning/phone-otp-auth";
import {
  LumiMascot,
  LummeoButton,
  LummeoCard,
  ProgressBar,
} from "@/components/lummeo";
import { useOnboarding } from "@/lib/onboarding/store";
import { defaults, type OnboardingInput } from "@/lib/onboarding/schema";
import { saveLearningProfile } from "@/lib/onboarding/client";
import { loadA0Progress, saveA0Progress } from "@/lib/a0/srs-queue";
import { loadGuestSnapshot, saveGuestSnapshot } from "@/lib/auth/guest-merge";
import { markPanelEntered } from "@/lib/auth/panel-gate";
import { trackEvent } from "@/lib/analytics/events";

type OnboardingLevel = "A0" | "A1" | "A2" | "B1" | "B2" | "placement";

const TOTAL_STEPS = 6;

const GOALS: Array<{
  id: string;
  label: string;
  sub: string;
  emoji: string;
  mappedPurpose: OnboardingInput["purpose"];
}> = [
  {
    id: "move",
    label: "Germaniyaga ko‘chish",
    sub: "Kundalik hayot va muloqot uchun",
    emoji: "✈️",
    mappedPurpose: "travel",
  },
  {
    id: "cert",
    label: "Sertifikat (Goethe / telc / ÖSD)",
    sub: "Imtihonlarga tizimli tayyorgarlik",
    emoji: "🎓",
    mappedPurpose: "exam",
  },
  {
    id: "work",
    label: "Ish va karyera",
    sub: "Kasbiy nemis tili va suhbatlar",
    emoji: "💼",
    mappedPurpose: "work",
  },
  {
    id: "study",
    label: "O‘qish (Ausbildung / Universitet)",
    sub: "Akademik lug‘at va grammatika",
    emoji: "📚",
    mappedPurpose: "exam",
  },
  {
    id: "hobby",
    label: "Shaxsiy qiziqish",
    sub: "Erkin suhbat va sayohat",
    emoji: "✨",
    mappedPurpose: "hobby",
  },
];

const LEVELS: Array<{
  id: OnboardingLevel;
  title: string;
  badge: string;
  desc: string;
}> = [
  {
    id: "A0",
    title: "0 dan boshlash (A0)",
    badge: "Yangi",
    desc: "Alifbo, talaffuz va eng muhim 150 ta so‘zdan boshlaymiz.",
  },
  {
    id: "A1",
    title: "A1 — Boshlang‘ich",
    badge: "A1",
    desc: "Oddiy salomlashish va asosiy so‘zlarni bilaman.",
  },
  {
    id: "A2",
    title: "A2 — Asosiy",
    badge: "A2",
    desc: "Kundalik mavzularda oddiy gap tuza olaman.",
  },
  {
    id: "B1",
    title: "B1 — O‘rta",
    badge: "B1",
    desc: "Mustaqil muloqot va imtihon darajasi.",
  },
  {
    id: "B2",
    title: "B2 — Yuqori o‘rta",
    badge: "B2",
    desc: "Erkin o‘qish, tinglash va kasbiy muloqot.",
  },
  {
    id: "placement",
    title: "Darajamni bilmayman — 3 daqiqalik test",
    badge: "Test",
    desc: "Qisqa test orqali eng mos darajangizni aniqlaymiz.",
  },
];

const DAILY_TIMES: Array<{ min: 5 | 10 | 20; label: string; sub: string }> = [
  { min: 5, label: "5 daqiqa / kun", sub: "Yengil start" },
  { min: 10, label: "10 daqiqa / kun", sub: "Tavsiya etiladi" },
  { min: 20, label: "20 daqiqa / kun", sub: "Tez natija" },
];

const REMINDER_TIMES = ["08:00", "13:00", "19:00", "21:00", "O‘chirish"];

export function OnboardingFlow() {
  const router = useRouter();
  const osReduced = useReducedMotion();
  const { catalog, refresh } = useLearning();
  const reduced = osReduced || catalog?.settings.effects === false;

  // 0: splash, 1: welcome, 2: goal, 3: level, 4: daily goal + reminder, 5: account
  const [step, setStep] = useState<number>(0);
  const [goalId, setGoalId] = useState<string>("move");
  const [level, setLevel] = useState<OnboardingLevel>("A0");
  const [dailyMin, setDailyMin] = useState<5 | 10 | 20>(10);
  const [reminder, setReminder] = useState<string>("19:00");
  const [showPhoneOtp, setShowPhoneOtp] = useState(false);
  const [busy, setBusy] = useState(false);

  async function persistAnswers() {
    const chosenGoal = GOALS.find((g) => g.id === goalId) ?? GOALS[0];
    const mappedLegacyLevel: OnboardingInput["level"] =
      level === "A2"
        ? "A2"
        : level === "B1" || level === "B2"
          ? "B1+"
          : "A1";

    const profile: OnboardingInput = {
      ...defaults,
      purpose: chosenGoal.mappedPurpose,
      level: mappedLegacyLevel,
      daily_goal: dailyMin,
      topic_ids: [],
    };

    try {
      await fetch("/api/profile/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: goalId,
          level,
          daily_goal_minutes: dailyMin,
          reminder_time: reminder === "O‘chirish" ? null : reminder,
        }),
      });
      if (catalog?.user) {
        await saveLearningProfile(profile);
        await refresh();
      }
      useOnboarding.getState().setProfile(profile);
      const a0 = loadA0Progress();
      saveA0Progress({ ...a0, dailyGoalMinutes: dailyMin });

      const guest = loadGuestSnapshot();
      saveGuestSnapshot({
        ...guest,
        onboarding: {
          goal: goalId,
          level,
          dailyGoalMinutes: dailyMin,
          reminderTime: reminder === "O‘chirish" ? null : reminder,
        },
      });
    } catch {
      // Non-blocking: never trap the user
    }

    trackEvent("onboarding_level_selected", {
      entry_choice: level === "A0" ? "zero" : level === "placement" ? "some" : "known",
      manual_level: level,
      goal: goalId,
      daily_minutes: dailyMin,
    });
  }

  async function finish(overrideRoute?: string) {
    if (busy) return;
    setBusy(true);
    markPanelEntered();
    await persistAnswers();

    if (overrideRoute) {
      router.push(overrideRoute);
      return;
    }

    if (level === "A0") {
      router.push("/a0");
    } else if (level === "placement") {
      router.push("/tests/placement");
    } else {
      router.push("/roadmap");
    }
  }

  async function startSocial(provider: "google" | "apple") {
    setBusy(true);
    markPanelEntered();
    await persistAnswers();
    try {
      const res = await fetch(`/auth/social/${provider}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: "login" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { url?: string };
        if (data.url) {
          window.location.assign(data.url);
          return;
        }
      }
    } catch {
      // fallback to login page
    }
    router.push("/login");
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[580px] pb-12">
        {/* Top bar */}
        <div className="mb-5 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="min-h-[44px] rounded-xl px-3 text-sm font-bold text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
            >
              ← Ortga
            </button>
          ) : (
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--lm-primary)]">
              Lummeo
            </span>
          )}
          <span className="font-mono text-xs font-bold text-[var(--lm-ink-muted)]">
            {step + 1} / {TOTAL_STEPS}
          </span>
        </div>

        <ProgressBar
          variant="segmented"
          segments={TOTAL_STEPS}
          value={((step + 1) / TOTAL_STEPS) * 100}
          className="mb-6"
        />

        <motion.div
          key={step}
          initial={reduced ? false : { opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduced ? 0 : 0.25, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {/* STEP 1: SPLASH */}
          {step === 0 && (
            <LummeoCard padding="lg" className="flex flex-col items-center text-center">
              <LumiMascot pose="wave" size={132} />
              <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[var(--lm-ink)]">
                Salom! Men Lumiman
              </h1>
              <p className="mt-2 max-w-md text-sm leading-6 text-[var(--lm-ink-secondary)]">
                O‘zbek tilida eng qulay nemis tili platformasi: aqlli lug‘at,
                interaktiv darslar, artikl o‘yinlari va daraja testlari — barchasi
                mutlaqo bepul.
              </p>
              <LummeoButton
                size="lg"
                fullWidth
                className="mt-7"
                onClick={() => setStep(1)}
              >
                Boshlash
              </LummeoButton>
              <Link
                href="/login"
                className="mt-3 inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--lm-primary)] hover:underline"
              >
                Allaqachon hisobingiz bormi? Kirish
              </Link>
            </LummeoCard>
          )}

          {/* STEP 2: WELCOME */}
          {step === 1 && (
            <LummeoCard padding="lg" className="space-y-5">
              <div className="flex items-center gap-4">
                <LumiMascot pose="cheer" size={76} />
                <div>
                  <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                    Nima uchun Lummeo?
                  </h2>
                  <p className="text-sm text-[var(--lm-ink-secondary)]">
                    Oddiy tarjima emas — so‘zni to‘g‘ri ishlatishni o‘rgatamiz.
                  </p>
                </div>
              </div>

              <div className="grid gap-3">
                {[
                  {
                    icon: "🔎",
                    title: "Nemischa ↔ O‘zbekcha aqlli lug‘at",
                    desc: "Artikllar (der ■ / die ▲ / das ●), ko‘plik, fe’l tuslanishi va misollar.",
                  },
                  {
                    icon: "🗺️",
                    title: "A0 dan B2 gacha yo‘l xaritasi",
                    desc: "Har kuni 5–20 daqiqalik qisqa darslar va ilmiy takrorlash (SRS).",
                  },
                  {
                    icon: "🎁",
                    title: "Hamma uchun 100% bepul",
                    desc: "Hech qanday yopiq funksiya yoki obuna to‘lovi yo‘q.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[var(--lm-ink)]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <LummeoButton size="lg" fullWidth onClick={() => setStep(2)}>
                Davom etish
              </LummeoButton>
            </LummeoCard>
          )}

          {/* STEP 3: GOAL */}
          {step === 2 && (
            <LummeoCard padding="lg" className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                  Nemis tilini nima uchun o‘rganyapsiz?
                </h2>
                <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                  Maqsadingizga qarab so‘z va darslarni moslashtiramiz.
                </p>
              </div>
              <div className="grid gap-2.5">
                {GOALS.map((g) => {
                  const selected = goalId === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setGoalId(g.id)}
                      className={`flex min-h-[60px] items-center gap-3.5 rounded-[16px] border p-3.5 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[var(--lm-primary)] border-b-4 bg-[var(--lm-primary-soft)]"
                          : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] hover:bg-[var(--lm-surface-muted)]"
                      }`}
                    >
                      <span className="text-2xl" aria-hidden="true">
                        {g.emoji}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[var(--lm-ink)]">
                          {g.label}
                        </p>
                        <p className="text-xs text-[var(--lm-ink-muted)]">
                          {g.sub}
                        </p>
                      </div>
                      {selected && (
                        <span className="font-bold text-[var(--lm-primary)]">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <LummeoButton size="lg" fullWidth onClick={() => setStep(3)}>
                Davom etish
              </LummeoButton>
            </LummeoCard>
          )}

          {/* STEP 4: LEVEL */}
          {step === 3 && (
            <LummeoCard padding="lg" className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                  Hozirgi darajangiz qanday?
                </h2>
                <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                  Istalgan vaqtda sozlamalardan o‘zgartirishingiz mumkin.
                </p>
              </div>
              <div className="grid gap-2.5">
                {LEVELS.map((lv) => {
                  const selected = level === lv.id;
                  return (
                    <button
                      key={lv.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setLevel(lv.id)}
                      className={`flex min-h-[58px] items-center gap-3 rounded-[16px] border p-3.5 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[var(--lm-primary)] border-b-4 bg-[var(--lm-primary-soft)]"
                          : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] hover:bg-[var(--lm-surface-muted)]"
                      }`}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lm-surface-muted)] font-mono text-xs font-bold text-[var(--lm-primary)]">
                        {lv.badge}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[var(--lm-ink)]">
                          {lv.title}
                        </p>
                        <p className="text-xs text-[var(--lm-ink-muted)]">
                          {lv.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <LummeoButton size="lg" fullWidth onClick={() => setStep(4)}>
                Davom etish
              </LummeoButton>
            </LummeoCard>
          )}

          {/* STEP 5: DAILY GOAL + REMINDER */}
          {step === 4 && (
            <LummeoCard padding="lg" className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                  Kunlik maqsad va eslatma
                </h2>
                <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                  Har kuni biroz mashq qilish katta natija beradi.
                </p>
              </div>

              <div className="grid gap-2.5">
                {DAILY_TIMES.map((item) => {
                  const selected = dailyMin === item.min;
                  return (
                    <button
                      key={item.min}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDailyMin(item.min)}
                      className={`flex min-h-[54px] items-center justify-between rounded-[16px] border px-4 py-3 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[var(--lm-primary)] border-b-4 bg-[var(--lm-primary-soft)]"
                          : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)]"
                      }`}
                    >
                      <span className="text-sm font-bold text-[var(--lm-ink)]">
                        {item.label}
                      </span>
                      <span className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <p className="mb-2 text-sm font-bold text-[var(--lm-ink)]">
                  Eslatma vaqti
                </p>
                <div className="flex flex-wrap gap-2">
                  {REMINDER_TIMES.map((time) => (
                    <button
                      key={time}
                      type="button"
                      aria-pressed={reminder === time}
                      onClick={() => setReminder(time)}
                      className={`min-h-[44px] rounded-full border px-4 text-xs font-bold transition-colors cursor-pointer ${
                        reminder === time
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                          : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              <LummeoButton size="lg" fullWidth onClick={() => setStep(5)}>
                Davom etish
              </LummeoButton>
            </LummeoCard>
          )}

          {/* STEP 6: ACCOUNT / GUEST */}
          {step === 5 && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex flex-col items-center text-center">
                <LumiMascot pose="trophy" size={96} />
                <h2 className="mt-3 font-display text-2xl font-bold text-[var(--lm-ink)]">
                  Rejangiz tayyor!
                </h2>
                <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                  Natijalaringiz barcha qurilmalarda saqlanishi uchun hisob
                  oching yoki mehmon sifatida darhol boshlang.
                </p>
              </div>

              <div className="grid gap-2.5">
                <LummeoButton
                  variant="secondary"
                  fullWidth
                  disabled={busy}
                  onClick={() => void startSocial("google")}
                >
                  Google orqali davom etish
                </LummeoButton>
                <LummeoButton
                  variant="secondary"
                  fullWidth
                  disabled={busy}
                  onClick={() => void startSocial("apple")}
                >
                  Apple orqali davom etish
                </LummeoButton>
                <LummeoButton
                  variant="secondary"
                  fullWidth
                  onClick={() => setShowPhoneOtp((s) => !s)}
                >
                  📱 Telefon raqami (SMS OTP)
                </LummeoButton>
              </div>

              {showPhoneOtp ? (
                <PhoneOtpAuth onSuccess={() => void finish()} />
              ) : null}

              <div className="pt-2">
                <LummeoButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={busy}
                  onClick={() => void finish()}
                >
                  Mehmon sifatida davom etish
                </LummeoButton>
                <p className="mt-2 text-center text-xs text-[var(--lm-ink-muted)]">
                  Keyinroq ro‘yxatdan o‘tsangiz, barcha XP va o‘rgangan
                  so‘zlaringiz avtomatik birlashtiriladi.
                </p>
              </div>
            </LummeoCard>
          )}
        </motion.div>
      </div>
    </Shell>
  );
}
