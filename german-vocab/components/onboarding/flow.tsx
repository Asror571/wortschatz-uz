"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { motionTokens } from "@/lib/preferences/motion";
import { motion, useReducedMotion } from "framer-motion";
import { useLearning } from "@/components/learning/provider";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/design/icon";
import { useOnboarding } from "@/lib/onboarding/store";
import {
  defaults,
  purposes,
  levels,
  type OnboardingInput,
} from "@/lib/onboarding/schema";
import { saveLearningProfile } from "@/lib/onboarding/client";
export function OnboardingFlow() {
  const t = useTranslations("Onboarding");
  const router = useRouter();
  const osReduced = useReducedMotion();
  const { catalog, status, refresh } = useLearning();
  const reduced = osReduced || catalog?.settings.effects === false;
  const stored = useOnboarding((s) => s.profile);
  const hydrated = useOnboarding((s) => s.hydrated);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<OnboardingInput | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const values = draft ?? stored ?? catalog?.learning_profile ?? defaults;
  const topics =
    catalog?.categories.filter(
      (c) => c.type === "topic" && c.slug.startsWith("owner-topic-"),
    ) ?? [];
  function update(patch: Partial<OnboardingInput>) {
    setDraft({ ...values, ...patch });
  }
  function toggleTopic(id: string) {
    const selected = values.topic_ids.includes(id);
    if (!selected && values.topic_ids.length >= 3) return;
    update({
      topic_ids: selected
        ? values.topic_ids.filter((x) => x !== id)
        : [...values.topic_ids, id],
    });
  }
  async function startLesson() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      if (catalog?.user) {
        await saveLearningProfile(values);
        await refresh();
      }
      useOnboarding.getState().setProfile(values);
      router.push("/study?intro=1");
    } catch {
      setError(true);
      setBusy(false);
    }
  }
  if (!hydrated || !catalog || status !== "ready")
    return (
      <Shell immersive>
        <LoadingOrEmpty />
      </Shell>
    );
  return (
    <Shell immersive>
      <div className="mx-auto max-w-[560px]">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label={t("exit")}
            className="flex size-11 items-center justify-center rounded-full border border-border bg-white text-slate-600"
          >
            <Icon name="close" />
          </Link>
          {step > 0 ? (
            <div
              className="flex gap-2"
              aria-label={t("step", { current: step, total: 3 })}
            >
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  aria-current={n === step ? "step" : undefined}
                  className={`h-2 w-7 rounded-full ${n <= step ? "bg-primary" : "bg-[var(--border)]"}`}
                />
              ))}
            </div>
          ) : (
            <span className="text-sm font-semibold text-primary">
              A1 · DE / UZ
            </span>
          )}
          <button
            className="min-h-11 px-2 text-sm font-semibold text-primary"
            onClick={() => void startLesson()}
            disabled={busy}
          >
            {t("quickStart")}
          </button>
        </div>
        <motion.section
          key={step}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : motionTokens.duration.micro }}
          className="surface p-5 pb-24 sm:p-8"
        >
          {step === 0 ? (
            <>
              <span className="mb-6 flex size-16 items-center justify-center rounded-3xl bg-[var(--surface-blue)] text-primary">
                <Icon name="book" className="size-8" />
              </span>
              <p className="eyebrow">{t("eyebrow")}</p>
              <h1 className="mt-3 text-3xl leading-tight font-bold">
                {t("welcome")}
              </h1>
              <p className="mt-4 text-base leading-7 text-slate-600">
                {t("welcomeDetail")}
              </p>
              <ul className="mt-6 space-y-4">
                {["fiveWords", "noAccount", "ownPace"].map((key) => (
                  <li key={key} className="flex items-center gap-3 text-base">
                    <Icon
                      name="check"
                      className="size-5 shrink-0 text-primary"
                    />
                    {t(key)}
                  </li>
                ))}
              </ul>
            </>
          ) : step === 1 ? (
            <>
              <p className="eyebrow">{t("step", { current: 1, total: 3 })}</p>
              <h1 className="mt-3 text-3xl font-bold">{t("purposeTitle")}</h1>
              <p className="mt-3 text-base leading-7 text-slate-600">
                {t("purposeDetail")}
              </p>
              <div
                role="group"
                aria-label={t("purposeTitle")}
                className="mt-6 grid gap-3"
              >
                {purposes.map((value) => (
                  <Choice
                    key={value}
                    selected={values.purpose === value}
                    onClick={() => update({ purpose: value })}
                  >
                    {t(`purposes.${value}`)}
                  </Choice>
                ))}
              </div>
            </>
          ) : step === 2 ? (
            <>
              <p className="eyebrow">{t("step", { current: 2, total: 3 })}</p>
              <h1 className="mt-3 text-3xl font-bold">{t("levelTitle")}</h1>
              <p className="mt-3 text-base leading-7 text-slate-600">
                {t("levelDetail")}
              </p>
              <div
                role="group"
                aria-label={t("levelTitle")}
                className="mt-6 grid gap-3"
              >
                {levels.map((value) => (
                  <Choice
                    key={value}
                    selected={values.level === value}
                    onClick={() => update({ level: value })}
                  >
                    {t(`levels.${value}`)}
                  </Choice>
                ))}
              </div>
              <p className="mt-5 rounded-2xl bg-[var(--surface-blue)] p-4 text-base leading-7 text-slate-700">
                {t("contentAvailability")}
              </p>
            </>
          ) : (
            <>
              <p className="eyebrow">{t("step", { current: 3, total: 3 })}</p>
              <h1 className="mt-3 text-3xl font-bold">{t("goalTitle")}</h1>
              <p className="mt-3 text-base leading-7 text-slate-600">
                {t("goalDetail")}
              </p>
              <div
                role="group"
                aria-label={t("goalTitle")}
                className="mt-5 grid grid-cols-3 gap-2"
              >
                {([5, 10, 20] as const).map((goal) => (
                  <Choice
                    key={goal}
                    selected={values.daily_goal === goal}
                    onClick={() => update({ daily_goal: goal })}
                  >
                    {t("goal", { count: goal })}
                    {goal === 10 ? (
                      <span className="mt-1 block text-xs">
                        {t("recommended")}
                      </span>
                    ) : null}
                  </Choice>
                ))}
              </div>
              {topics.length ? (
                <fieldset className="mt-7">
                  <legend className="text-lg font-bold">
                    {t("topicsTitle")}
                  </legend>
                  <p className="mt-2 text-base leading-6 text-slate-600">
                    {t("topicsDetail")}
                  </p>
                  <div className="mt-4 grid max-h-72 grid-cols-2 gap-2 overflow-y-auto p-1">
                    {topics.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        role="checkbox"
                        aria-checked={values.topic_ids.includes(topic.id)}
                        disabled={
                          !values.topic_ids.includes(topic.id) &&
                          values.topic_ids.length >= 3
                        }
                        onClick={() => toggleTopic(topic.id)}
                        className={`min-h-14 break-words rounded-2xl border px-3 py-3 text-left text-sm font-semibold ${values.topic_ids.includes(topic.id) ? "border-primary bg-[var(--surface-blue)] text-primary" : "border-border bg-white text-slate-700"}`}
                      >
                        {topic.title_uz}
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {t("topicsAvailability")}
                  </p>
                </fieldset>
              ) : null}
            </>
          )}
          {error ? (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-4 text-base leading-6 text-red-800"
            >
              {t("saveError")}
            </p>
          ) : null}
          <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-[560px] gap-3 border-t border-border bg-white/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-sm sm:static sm:mt-7 sm:border-0 sm:bg-transparent sm:p-0">
            {step > 0 ? (
              <Button
                variant="outline"
                disabled={busy}
                aria-label={t("back")}
                onClick={() => setStep(step - 1)}
              >
                <Icon name="chevron" className="size-4 rotate-180" />
              </Button>
            ) : null}
            <Button
              className="flex-1 text-base"
              disabled={busy}
              onClick={() =>
                step < 3 ? setStep(step + 1) : void startLesson()
              }
            >
              {t(
                busy
                  ? "saving"
                  : step === 0
                    ? "start"
                    : step === 3
                      ? "beginLesson"
                      : "next",
              )}
              <Icon name="arrow" className="ml-3 size-4" />
            </Button>
          </div>
        </motion.section>
      </div>
    </Shell>
  );
}
function Choice({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-16 rounded-2xl border-2 px-4 py-4 text-base font-semibold ${selected ? "border-primary bg-[var(--surface-blue)] text-[var(--ink-blue)]" : "border-border bg-white text-slate-700"}`}
    >
      {children}
    </button>
  );
}
