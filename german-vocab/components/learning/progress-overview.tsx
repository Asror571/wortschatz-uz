"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { Shell, LoadingOrEmpty } from "./shell";
import { Icon } from "@/components/design/icon";
import { GermanWord } from "./word-card";
import { SpeakButton } from "@/components/audio/speak-button";
import { learningInsights } from "@/lib/learning/insights";
import { tashkentDay } from "@/lib/srs";
import { evaluate } from "@/lib/learning/exercises";
export function ProgressOverview() {
  const t = useTranslations("Progress");
  const { catalog, status, states, now, daily, events } = useLearning();
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  const info = learningInsights(catalog.words, states, new Date(now));
  const todayEvents = events.filter(
    (e) => tashkentDay(new Date(e.created_at)) === tashkentDay(new Date(now)),
  );
  const guestCorrect = todayEvents.filter((e) => {
    const word = catalog.words.find((w) => w.id === e.word_id);
    return word && evaluate(word, e.mode, e.answer, e.typing_mode).correct;
  }).length;
  const correct = catalog.user ? daily.correct : guestCorrect;
  const accuracy = daily.reviews
    ? Math.round((correct / daily.reviews) * 100)
    : null;
  const milestones = [
    { value: info.seen, target: 5, key: "firstFive" },
    { value: info.seen, target: 10, key: "firstTen" },
    { value: info.mastered, target: 1, key: "firstSolid" },
  ];
  return (
    <Shell>
      <p className="eyebrow">{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
        {t("intro")}
      </p>
      <div className="mt-7 grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { value: info.seen, key: "seen", icon: "book" },
          { value: info.mastered, key: "solid", icon: "check" },
          {
            value: accuracy === null ? "—" : `${accuracy}%`,
            key: "accuracy",
            icon: "target",
          },
        ].map((item) => (
          <section key={item.key} className="card-3d p-4 sm:p-6">
            <Icon
              name={item.icon as "book" | "check" | "target"}
              className="mb-4 size-5 text-primary"
            />
            <p className="text-2xl font-extrabold sm:text-3xl tabular-nums">{item.value}</p>
            <h2 className="mt-2 break-words text-[10px] font-bold sm:text-sm">
              {t(`stats.${item.key}`)}
            </h2>
            <p className="mt-2 hidden text-xs leading-5 text-[var(--ds-muted)] sm:block">
              {t(`descriptions.${item.key}`)}
            </p>
          </section>
        ))}
      </div>
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="card-3d p-5 sm:p-7">
          <h2 className="section-title">{t("memoryTitle")}</h2>
          <p className="mt-2 text-xs leading-6 text-[var(--ds-muted)]">
            {t("memoryDetail")}
          </p>
          <div className="mt-6 space-y-5">
            {info.boxes.map((count, i) => (
              <div key={i}>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="font-bold">{t(`boxes.${i + 1}`)}</span>
                  <span className="text-[var(--ds-muted)] tabular-nums">
                    {t("wordCount", { count })}
                  </span>
                </div>
                <progress
                  aria-label={t(`boxes.${i + 1}`)}
                  className="h-2 w-full"
                  value={count}
                  max={Math.max(1, info.seen)}
                />
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-xl bg-[var(--surface-blue)] p-4 text-xs leading-6 text-primary">
            {t("memoryHonesty")}
          </p>
        </section>
        <aside className="space-y-5">
          <section className="card-3d card-3d-banner p-6">
            <Icon name="repeat" className="mb-4 size-6 text-amber-300" />
            <h2 className="text-lg font-extrabold">{t("nextTitle")}</h2>
            <p className="mt-3 text-sm leading-6 text-white/80">
              {t(
                info.due.length
                  ? "dueNow"
                  : info.nextDays === 1
                    ? "tomorrow"
                    : info.nextDays
                      ? "inDays"
                      : "noSchedule",
                { count: info.due.length || info.nextDays || 0 },
              )}
            </p>
            <Link
              href={info.due.length ? "/study" : "/games"}
              className="btn-3d btn-3d-accent mt-5 text-xs font-black min-h-11 px-5"
            >
              {t(info.due.length ? "reviewNow" : "practice")}
              <Icon name="arrow" className="size-4" />
            </Link>
          </section>
          <section className="card-3d p-5 sm:p-6">
            <h2 className="text-sm font-extrabold">{t("milestones")}</h2>
            <ul className="mt-4 space-y-4">
              {milestones.map((m) => (
                <li key={m.key} className="flex items-center gap-3">
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${m.value >= m.target ? "bg-[var(--ds-green)]/15 text-[var(--ds-green)]" : "bg-[var(--surface-blue)] text-[var(--ds-muted)]"}`}
                  >
                    <Icon
                      name={m.value >= m.target ? "check" : "flag"}
                      className="size-4"
                    />
                  </span>
                  <span className="flex-1 text-xs font-bold">
                    {t(`milestoneNames.${m.key}`)}
                  </span>
                  <span className="text-[10px] text-[var(--ds-muted)] tabular-nums">
                    {Math.min(m.value, m.target)}/{m.target}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
      {info.difficult.length ? (
        <section className="mt-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="section-title">{t("difficult")}</h2>
            <Link href="/games#mistake_recall" className="quiet-link hover:underline">
              {t("repair")}
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {info.difficult.slice(0, 6).map((w) => (
              <li key={w.id} className="card-3d card-3d-interactive flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-extrabold">
                    <GermanWord word={w} />
                  </p>
                  <p className="mt-2 text-xs text-[var(--ds-muted)]">
                    {w.translation_uz}
                  </p>
                </div>
                <SpeakButton
                  text={`${w.article ? `${w.article} ` : ""}${w.lemma}`}
                  label={`${w.lemma} talaffuzini tinglash`}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {!info.seen ? (
        <Link
          href="/study"
          className="btn-3d btn-3d-primary mt-7 w-full text-base sm:w-auto"
        >
          {t("start")}
          <Icon name="arrow" className="size-5" />
        </Link>
      ) : null}
    </Shell>
  );
}
