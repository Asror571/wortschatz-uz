"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { motionTokens } from "@/lib/preferences/motion";
import { useLearning } from "@/components/learning/provider";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { useOnboarding } from "@/lib/onboarding/store";
import { defaults, type OnboardingInput } from "@/lib/onboarding/schema";
import { saveLearningProfile } from "@/lib/onboarding/client";
import { loadA0Progress, saveA0Progress } from "@/lib/a0/srs-queue";
import { trackEvent } from "@/lib/analytics/events";

type EntryChoice = "zero" | "some" | "known";
type ManualLevel = "A1" | "A2" | "B1" | "B2";

const GOALS: Array<{
  id: string;
  label: string;
  emoji: string;
  mappedPurpose: OnboardingInput["purpose"];
}> = [
  {
    id: "move",
    label: "Germaniyaga ko‘chish",
    emoji: "✈️",
    mappedPurpose: "travel",
  },
  {
    id: "cert",
    label: "Sertifikat (Goethe / telc)",
    emoji: "🎓",
    mappedPurpose: "exam",
  },
  { id: "work", label: "Ish va karyera", emoji: "💼", mappedPurpose: "work" },
  {
    id: "study",
    label: "O‘qish (Ausbildung / Uni)",
    emoji: "📚",
    mappedPurpose: "exam",
  },
  {
    id: "hobby",
    label: "Shaxsiy qiziqish",
    emoji: "✨",
    mappedPurpose: "hobby",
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

  const [step, setStep] = useState<number>(0);
  const [entryChoice, setEntryChoice] = useState<EntryChoice>("zero");
  const [manualLevel, setManualLevel] = useState<ManualLevel>("A1");
  const [goalId, setGoalId] = useState<string>("move");
  const [dailyMin, setDailyMin] = useState<5 | 10 | 20>(10);
  const [reminder, setReminder] = useState<string>("19:00");
  const [busy, setBusy] = useState(false);

  async function finish(overrideRoute?: string) {
    if (busy) return;
    setBusy(true);

    const chosenGoal = GOALS.find((g) => g.id === goalId) ?? GOALS[0];
    const mappedLevel: OnboardingInput["level"] =
      entryChoice === "known"
        ? manualLevel === "A1"
          ? "A1"
          : manualLevel === "A2"
            ? "A2"
            : "B1+"
        : "A1";

    const profile: OnboardingInput = {
      ...defaults,
      purpose: chosenGoal.mappedPurpose,
      level: mappedLevel,
      daily_goal: dailyMin,
      topic_ids: [],
    };

    try {
      if (catalog?.user) {
        await saveLearningProfile(profile);
        await refresh();
      }
      useOnboarding.getState().setProfile(profile);
      const a0 = loadA0Progress();
      saveA0Progress({ ...a0, dailyGoalMinutes: dailyMin });
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "lummeo_onboarding_meta",
          JSON.stringify({
            entryChoice,
            manualLevel,
            goalId,
            dailyMin,
            reminder,
          }),
        );
      }
    } catch {
      // Non-blocking: never trap the user behind a signup/API wall
    }

    trackEvent("onboarding_level_selected", {
      entry_choice: entryChoice,
      manual_level: entryChoice === "known" ? manualLevel : "A0",
      goal: goalId,
      daily_minutes: dailyMin,
    });

    if (overrideRoute) {
      router.push(overrideRoute);
      return;
    }

    if (entryChoice === "zero") {
      router.push("/a0");
    } else if (entryChoice === "some") {
      router.push("/tests/placement");
    } else {
      router.push("/study");
    }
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
              aria-label="Orqaga"
              className="flex size-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            >
              <Icon name="arrow" className="size-5 rotate-180" />
            </button>
          ) : (
            <Link
              href="/"
              aria-label="Chiqish"
              className="flex size-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            >
              <Icon name="close" className="size-5" />
            </Link>
          )}

          <div className="flex gap-2" aria-label={`Qadam ${step + 1} / 4`}>
            {[0, 1, 2, 3].map((n) => (
              <span
                key={n}
                className={`h-2 w-8 rounded-full transition-colors ${
                  n <= step ? "bg-[#4338CA]" : "bg-[var(--border)]"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void finish("/a0")}
            className="min-h-11 px-2 text-sm font-bold text-[#4338CA]"
          >
            O‘tkazib yuborish
          </button>
        </div>

        <motion.section
          key={step}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : motionTokens.duration.micro }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-8"
        >
          {/* Step 0: Starting Level */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4338CA]">
                  LUMMEO · DE / UZ
                </p>
                <h1 className="mt-1 text-2xl font-black text-[var(--text)] sm:text-3xl">
                  Nemis tilini qaysi darajadan boshlaysiz?
                </h1>
                <p className="mt-1.5 text-sm text-[var(--muted)]">
                  Ro‘yxatdan o‘tish shart emas — birinchi darsni darhol
                  boshlashingiz mumkin.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setEntryChoice("zero");
                    setStep(1);
                  }}
                  className="flex min-h-[76px] w-full items-center gap-4 rounded-2xl border-2 border-[#4338CA] bg-[#F3F2FF] p-4 text-left transition hover:bg-[#E7E5FF]"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#4338CA] text-2xl text-white">
                    🌱
                  </span>
                  <div>
                    <p className="text-base font-black text-[#17153B]">
                      Noldan boshlayman
                    </p>
                    <p className="text-xs font-medium text-[#4338CA]">
                      Testsiz, alifbo va eng oson so‘zlardan (A0 → A1)
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEntryChoice("some");
                    setStep(1);
                  }}
                  className="flex min-h-[76px] w-full items-center gap-4 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[#4338CA]"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
                    🧭
                  </span>
                  <div>
                    <p className="text-base font-black text-[var(--text)]">
                      Biroz bilaman
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Qisqa daraja aniqlash testi (Lesen + Hören)
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEntryChoice("known");
                    setStep(1);
                  }}
                  className="flex min-h-[76px] w-full items-center gap-4 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[#4338CA]"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
                    🎯
                  </span>
                  <div>
                    <p className="text-base font-black text-[var(--text)]">
                      Darajamni bilaman
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      A1, A2, B1 yoki B2 ni o‘zingiz tanlang
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Manual Level (if known) OR Goal */}
          {step === 1 && (
            <div className="space-y-5">
              {entryChoice === "known" && (
                <div className="space-y-2.5">
                  <h2 className="text-lg font-black text-[var(--text)]">
                    Qaysi darajadan davom etasiz?
                  </h2>
                  <div className="grid grid-cols-4 gap-2">
                    {(["A1", "A2", "B1", "B2"] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setManualLevel(lvl)}
                        className={`min-h-12 rounded-2xl border-2 text-base font-black transition ${
                          manualLevel === lvl
                            ? "border-[#4338CA] bg-[#4338CA] text-white"
                            : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)]"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h2 className="text-xl font-black text-[var(--text)]">
                  Asosiy maqsadingiz nima?
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Darslarni maqsadingizga moslashtiramiz.
                </p>
              </div>

              <div className="space-y-2.5">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoalId(g.id)}
                    className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl border-2 px-4 text-left text-sm font-extrabold transition ${
                      goalId === g.id
                        ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    <span className="text-xl">{g.emoji}</span>
                    <span>{g.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490]"
              >
                Davom etish →
              </button>
            </div>
          )}

          {/* Step 2: Daily time */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-[var(--text)]">
                  Kuniga necha daqiqa ajrata olasiz?
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Oz-ozdan, lekin har kuni — eng samarali usul.
                </p>
              </div>

              <div className="space-y-2.5">
                {DAILY_TIMES.map((opt) => (
                  <button
                    key={opt.min}
                    type="button"
                    onClick={() => setDailyMin(opt.min)}
                    className={`flex min-h-[60px] w-full items-center justify-between rounded-2xl border-2 px-4 text-left transition ${
                      dailyMin === opt.min
                        ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    <span className="text-base font-black">{opt.label}</span>
                    <span className="text-xs font-bold text-[#4338CA]">
                      {opt.sub}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490]"
              >
                Davom etish →
              </button>
            </div>
          )}

          {/* Step 3: Reminder time + Start */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-[var(--text)]">
                  Qaysi vaqtda eslatma qulay?
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Istalgan payt profil sozlamalaridan o‘zgartirishingiz mumkin.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {REMINDER_TIMES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setReminder(t)}
                    className={`min-h-12 rounded-2xl border-2 px-4 text-sm font-extrabold transition ${
                      reminder === t
                        ? "border-[#4338CA] bg-[#4338CA] text-white"
                        : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void finish()}
                className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white shadow-sm hover:bg-[#2A2490] disabled:opacity-50"
              >
                {entryChoice === "zero"
                  ? "Birinchi A0 darsini boshlash →"
                  : entryChoice === "some"
                    ? "Daraja aniqlash testini boshlash →"
                    : `${manualLevel} darajasini boshlash →`}
              </button>
            </div>
          )}
        </motion.section>
      </div>
    </Shell>
  );
}
