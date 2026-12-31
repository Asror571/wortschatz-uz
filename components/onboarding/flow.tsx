"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { useLearning } from "@/components/learning/provider";
import { Shell } from "@/components/learning/shell";
import {
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
} from "@/components/lummeo";
import { useOnboarding } from "@/lib/onboarding/store";
import { defaults, type OnboardingInput } from "@/lib/onboarding/schema";
import { saveLearningProfile } from "@/lib/onboarding/client";
import { loadA0Progress, saveA0Progress } from "@/lib/a0/srs-queue";
import { firstLessonIdForLevel } from "@/lib/roadmap/first-lesson";
import { loadGuestSnapshot, saveGuestSnapshot } from "@/lib/auth/guest-merge";
import { markPanelEntered } from "@/lib/auth/panel-gate";
import { trackEvent } from "@/lib/analytics/events";
import { trackLummeoEvent } from "@/lib/analytics/lummeo-analytics";

export type OnboardingLevel = "A0" | "A1" | "A2" | "B1" | "B2" | "placement";

export interface OnboardingInitialState {
  step?: number;
  goal?: string;
  level?: OnboardingLevel;
  dailyGoalMinutes?: 5 | 10 | 20;
  reminderTime?: string;
  notificationsEnabled?: boolean;
  telegramLinked?: boolean;
  canLinkTelegram?: boolean;
}

const TOTAL_STEPS = 5;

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
    id: "family",
    label: "Oilaviy ko‘chish (Familienzusammenführung)",
    sub: "Oila birlashuvi va kundalik hayot uchun",
    emoji: "👨‍👩‍👧",
    mappedPurpose: "family",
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

const DAILY_TIMES: Array<{
  min: 5 | 10 | 20;
  label: string;
  sub: string;
  emoji: string;
}> = [
  { min: 5, label: "5 daqiqa / kun", sub: "Yengil start", emoji: "🌱" },
  { min: 10, label: "10 daqiqa / kun", sub: "Tavsiya etiladi", emoji: "⭐" },
  { min: 20, label: "20 daqiqa / kun", sub: "Tez natija", emoji: "🚀" },
];

const REMINDER_TIMES = ["08:00", "13:00", "19:00", "21:00", "O‘chirish"];

export function OnboardingFlow({
  initial,
}: {
  initial?: OnboardingInitialState;
}) {
  const router = useRouter();
  const osReduced = useReducedMotion();
  const { catalog, refresh } = useLearning();
  const reduced = osReduced || catalog?.settings.effects === false;

  // 0: goal, 1: level, 2: daily goal, 3: notifications & Telegram link, 4: ready
  const [step, setStep] = useState<number>(
    Math.min(TOTAL_STEPS - 1, Math.max(0, initial?.step ?? 0)),
  );
  const [goalId, setGoalId] = useState<string>(initial?.goal ?? "move");
  const [level, setLevel] = useState<OnboardingLevel>(initial?.level ?? "A0");
  const [dailyMin, setDailyMin] = useState<5 | 10 | 20>(
    initial?.dailyGoalMinutes ?? 10,
  );
  const [reminder, setReminder] = useState<string>(
    initial?.notificationsEnabled === false
      ? "O‘chirish"
      : (initial?.reminderTime ?? "19:00"),
  );
  const [tgLinked] = useState<boolean>(Boolean(initial?.telegramLinked));
  const [tgLinking, setTgLinking] = useState(false);
  const [tgLinkStatus, setTgLinkStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveStepProgress(
    nextStep: number,
    overrides?: {
      goal?: string;
      level?: OnboardingLevel;
      dailyMin?: 5 | 10 | 20;
      reminder?: string;
    },
  ) {
    const activeReminder = overrides?.reminder ?? reminder;
    const notifEnabled = activeReminder !== "O‘chirish";
    trackLummeoEvent({
      name: "onboarding_step_viewed",
      props: { step: nextStep + 1 },
    });
    try {
      await fetch("/api/profile/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          onboarding_step: nextStep,
          goal: overrides?.goal ?? goalId,
          level: overrides?.level ?? level,
          daily_goal_minutes: overrides?.dailyMin ?? dailyMin,
          reminder_time: notifEnabled ? activeReminder : null,
          notifications_enabled: notifEnabled,
        }),
      });
    } catch {
      // Non-blocking partial step save
    }
  }

  function advanceStep(nextStep: number) {
    const clamped = Math.min(TOTAL_STEPS - 1, Math.max(0, nextStep));
    setStep(clamped);
    void saveStepProgress(clamped);
    // Step cards vary a lot in height; without this the header/progress bar
    // visibly jump position as the page's scroll height changes under them.
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
  }

  async function connectTelegramBot() {
    if (tgLinking) return;
    setTgLinking(true);
    setTgLinkStatus(null);
    try {
      const res = await fetch("/api/auth/telegram/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetPath: "/onboarding" }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setTgLinkStatus(
          data.error ??
            "Bot havolasini yaratib bo‘lmadi. Keyinroq sozlamalardan ulashingiz mumkin.",
        );
        return;
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
      setTgLinkStatus(
        "Telegram bot ochildi — botda Start tugmasini bosing va shu sahifada davom eting.",
      );
    } catch {
      setTgLinkStatus(
        "Tarmoq xatoligi — keyinroq profildan ulashingiz mumkin.",
      );
    } finally {
      setTgLinking(false);
    }
  }

  async function persistAnswers() {
    const chosenGoal = GOALS.find((g) => g.id === goalId) ?? GOALS[0];
    const mappedLegacyLevel: OnboardingInput["level"] =
      level === "A2" ? "A2" : level === "B1" || level === "B2" ? "B1+" : "A1";

    const profile: OnboardingInput = {
      ...defaults,
      purpose: chosenGoal.mappedPurpose,
      level: mappedLegacyLevel,
      daily_goal: dailyMin,
      topic_ids: [],
    };
    const notifEnabled = reminder !== "O‘chirish";

    try {
      await fetch("/api/profile/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: goalId,
          level,
          daily_goal_minutes: dailyMin,
          reminder_time: notifEnabled ? reminder : null,
          notifications_enabled: notifEnabled,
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
          reminderTime: notifEnabled ? reminder : null,
        },
      });
    } catch {
      // Non-blocking: never trap the user
    }

    trackLummeoEvent({
      name: "onboarding_completed",
      props: { level, goal: goalId, daily_minutes: dailyMin },
    });
    trackEvent("onboarding_level_selected", {
      entry_choice:
        level === "A0" ? "zero" : level === "placement" ? "some" : "known",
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

    const firstLessonId =
      level === "placement" ? null : firstLessonIdForLevel(level);

    const dest = overrideRoute
      ? overrideRoute
      : level === "placement"
        ? "/tests/placement"
        : firstLessonId
          ? `/lesson/${firstLessonId}?tab=intro`
          : `/roadmap?level=${level}`;

    if (typeof window !== "undefined") {
      window.location.assign(new URL(dest, window.location.origin).href);
      return;
    }
    router.push(dest);
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[560px] px-1 pb-12">
        {/* Top bar */}
        <div className="mb-4 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => advanceStep(step - 1)}
              className="min-h-[44px] rounded-xl px-3 text-sm font-bold text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
            >
              ← Ortga
            </button>
          ) : (
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--lm-primary)]">
              Lummeo · Boshlash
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
          className="mb-5"
        />

        <motion.div
          key={step}
          initial={reduced ? false : { opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: reduced ? 0 : 0.22,
            ease: [0.2, 0.8, 0.2, 1],
          }}
        >
          {/* STEP 1: GOAL */}
          {step === 0 && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex items-center gap-3.5">
                <LumiMascot pose="wave" size={64} />
                <div>
                  <h1 className="font-display text-xl font-bold text-[var(--lm-ink)] sm:text-2xl">
                    Nemis tilini nima uchun o‘rganyapsiz?
                  </h1>
                  <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)] sm:text-sm">
                    Maqsadingizga qarab so‘z va darslarni moslaymiz.
                  </p>
                </div>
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
                      className={`flex min-h-[58px] items-center gap-3.5 rounded-[16px] border p-3.5 text-left transition-all cursor-pointer ${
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
              <div className="grid gap-2 pt-1">
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => advanceStep(1)}
                >
                  Davom etish
                </LummeoButton>
                <button
                  type="button"
                  onClick={() => advanceStep(1)}
                  className="min-h-[44px] w-full rounded-xl text-xs font-bold text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)] cursor-pointer"
                >
                  Hozircha o‘tkazib yuborish
                </button>
              </div>
            </LummeoCard>
          )}

          {/* STEP 2: LEVEL */}
          {step === 1 && (
            <LummeoCard padding="lg" className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--lm-ink)] sm:text-2xl">
                  Hozirgi darajangiz qanday?
                </h2>
                <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] sm:text-sm">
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
                      className={`flex min-h-[56px] items-center gap-3 rounded-[16px] border p-3.5 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[var(--lm-primary)] border-b-4 bg-[var(--lm-primary-soft)]"
                          : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] hover:bg-[var(--lm-surface-muted)]"
                      }`}
                    >
                      <span className="flex h-10 min-w-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[var(--lm-surface-muted)] px-1.5 font-mono text-xs font-bold text-[var(--lm-primary)]">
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
              <div className="grid gap-2 pt-1">
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => advanceStep(2)}
                >
                  Davom etish
                </LummeoButton>
                <button
                  type="button"
                  onClick={() => advanceStep(2)}
                  className="min-h-[44px] w-full rounded-xl text-xs font-bold text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)] cursor-pointer"
                >
                  Hozircha o‘tkazib yuborish
                </button>
              </div>
            </LummeoCard>
          )}

          {/* STEP 3: DAILY GOAL */}
          {step === 2 && (
            <LummeoCard padding="lg" className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--lm-ink)] sm:text-2xl">
                  Kunlik maqsadingizni tanlang
                </h2>
                <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] sm:text-sm">
                  Har kuni oz-ozdan mashq qilish katta natija beradi.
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
                      className={`flex min-h-[58px] items-center gap-3.5 rounded-[16px] border px-4 py-3 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[var(--lm-primary)] border-b-4 bg-[var(--lm-primary-soft)]"
                          : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)]"
                      }`}
                    >
                      <span className="text-2xl" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[var(--lm-ink)]">
                          {item.label}
                        </p>
                        <p className="text-xs text-[var(--lm-ink-muted)]">
                          {item.sub}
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

              <div className="grid gap-2 pt-1">
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => advanceStep(3)}
                >
                  Davom etish
                </LummeoButton>
                <button
                  type="button"
                  onClick={() => advanceStep(3)}
                  className="min-h-[44px] w-full rounded-xl text-xs font-bold text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)] cursor-pointer"
                >
                  Hozircha o‘tkazib yuborish
                </button>
              </div>
            </LummeoCard>
          )}

          {/* STEP 4: NOTIFICATIONS + TELEGRAM BOT CONNECT */}
          {step === 3 && (
            <LummeoCard padding="lg" className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--lm-ink)] sm:text-2xl">
                  {initial?.canLinkTelegram
                    ? "Eslatma va Telegram bildirishnomalari"
                    : "Kunlik eslatma vaqti"}
                </h2>
                <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] sm:text-sm">
                  Tinch soatlarda (22:00–08:00) hech qanday xabar yuborilmaydi.
                  Istalgan vaqtda o‘chirishingiz mumkin.
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                  Qulay eslatma vaqti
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

              {initial?.canLinkTelegram && !tgLinked && (
                <div className="rounded-2xl border border-[#229ED9]/30 bg-[#229ED9]/8 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--lm-ink)]">
                    <LummeoIcon
                      name="sparkles"
                      className="size-4 text-[#229ED9]"
                    />
                    <span>Telegram bot orqali bepul eslatma olish</span>
                  </div>
                  <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                    Botni hisobingizga bog‘lab qo‘ysangiz, kunlik seriya va
                    takrorlash eslatmalarini to‘g‘ridan-to‘g‘ri Telegram’da
                    olasiz.
                  </p>
                  <button
                    type="button"
                    disabled={tgLinking}
                    onClick={() => void connectTelegramBot()}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-4 text-xs font-extrabold text-white hover:bg-[#1B8BC2] disabled:opacity-60 cursor-pointer"
                  >
                    {tgLinking
                      ? "Havola tayyorlanmoqda..."
                      : "Telegram botni ulash"}
                  </button>
                  {tgLinkStatus && (
                    <p className="text-xs font-medium text-[var(--lm-ink-secondary)]">
                      {tgLinkStatus}
                    </p>
                  )}
                </div>
              )}

              {tgLinked && (
                <p className="rounded-xl bg-emerald-500/12 px-3.5 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  ✓ Telegram bot hisobingizga ulangan — eslatmalar faol.
                </p>
              )}

              <div className="grid gap-2">
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => advanceStep(4)}
                >
                  Davom etish
                </LummeoButton>
                <button
                  type="button"
                  onClick={() => {
                    setReminder("O‘chirish");
                    setStep(4);
                    void saveStepProgress(4, { reminder: "O‘chirish" });
                  }}
                  className="min-h-[44px] w-full rounded-xl text-xs font-bold text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)] cursor-pointer"
                >
                  Keyinroq sozlayman
                </button>
              </div>
            </LummeoCard>
          )}

          {/* STEP 5: PLAN READY */}
          {step === 4 && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex flex-col items-center text-center">
                <LumiMascot pose="trophy" size={96} />
                <h2 className="mt-3 font-display text-2xl font-bold text-[var(--lm-ink)]">
                  Shaxsiy rejangiz tayyor!
                </h2>
                <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                  Darajangiz ({level}) va kunlik maqsadingiz ({dailyMin} daq)
                  saqlandi. Hoziroq birinchi darsni boshlang!
                </p>
              </div>

              <div className="grid gap-2.5 pt-2">
                <LummeoButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={busy}
                  onClick={() => void finish()}
                >
                  Darsni boshlash
                </LummeoButton>
                <LummeoButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  disabled={busy}
                  onClick={() => void finish("/")}
                >
                  Asosiy panelni ochish
                </LummeoButton>
              </div>
            </LummeoCard>
          )}
        </motion.div>
      </div>
    </Shell>
  );
}
