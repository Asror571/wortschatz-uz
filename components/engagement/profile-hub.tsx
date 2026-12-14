"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLearning } from "@/components/learning/provider";
import { Shell } from "@/components/learning/shell";
import {
  ACHIEVEMENT_RULES,
  evaluateNewAchievements,
  type LeagueTier,
  type RankedLeaderboardRow,
} from "@/packages/gamification";
import { loadSavedSearchWords } from "@/lib/search/saved-words-store";
import { loadRoadmapProgress } from "@/lib/roadmap/progress-store";
import { loadRetentionSnapshot } from "@/lib/retention/streak-xp-srs";
import { fireConfetti } from "@/lib/ui/confetti";
import {
  Badge,
  Input,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Modal,
  ProgressBar,
  SegmentedControl,
  StreakChip,
  Toast,
  XpChip,
} from "@/components/lummeo";

export function ProfileHub() {
  const { catalog, refresh } = useLearning();
  const isGuest = !catalog?.user;

  const [customDisplayName, setCustomDisplayName] = useState<string | null>(
    null,
  );
  const [editNameInput, setEditNameInput] = useState("");
  const displayName =
    customDisplayName ?? catalog?.user?.display_name ?? "O‘quvchi";
  const [savingProfile, setSavingProfile] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [league, setLeague] = useState<LeagueTier>("Bronza");
  const [board, setBoard] = useState<{
    top: RankedLeaderboardRow[];
    pinnedUser: RankedLeaderboardRow | null;
  }>({ top: [], pinnedUser: null });

  const [streakDays, setStreakDays] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [freezes, setFreezes] = useState(1);
  const [streakLostDemo, setStreakLostDemo] = useState(false);
  const [dailyGoalMin, setDailyGoalMin] = useState(10);
  const [todayMin, setTodayMin] = useState(0);

  const [unlockedSlugs, setUnlockedSlugs] = useState<string[]>([]);
  const [celebratingSlug, setCelebratingSlug] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const syncProfile = () => {
      const wordsCount = loadSavedSearchWords().length;
      const progressRecords = Object.values(loadRoadmapProgress());
      const lessonsCount = progressRecords.length;
      const retention = loadRetentionSnapshot();
      const computedXp = Math.max(
        wordsCount * 10 + lessonsCount * 35,
        retention.totalXp,
      );
      const activeStreak = Math.max(
        retention.streak,
        lessonsCount > 0 || wordsCount > 0 ? 1 : 0,
      );

      const newly = evaluateNewAchievements(
        {
          streakDays: activeStreak,
          learnedWordsCount: wordsCount,
          articlesCorrectCount: wordsCount,
          essaysSubmittedCount: 0,
          lessonsCompletedCount: Math.max(lessonsCount, retention.todayLessons),
          perfectLessonsCount: progressRecords.filter(
            (r) => r.bestScore === 100,
          ).length,
        },
        [],
      );
      setTotalXp(computedXp);
      setStreakDays(activeStreak);
      setFreezes(retention.freezes);
      setTodayMin(
        Math.min(
          dailyGoalMin,
          retention.todayLessons * 5 + Math.min(5, wordsCount),
        ),
      );
      setUnlockedSlugs(newly.map((a) => a.slug));
    };

    queueMicrotask(syncProfile);
    window.addEventListener("lummeo:retention-updated", syncProfile);
    return () =>
      window.removeEventListener("lummeo:retention-updated", syncProfile);
  }, [dailyGoalMin]);

  useEffect(() => {
    fetch(`/api/leaderboard?league=${encodeURIComponent(league)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.top) {
          setBoard({ top: data.top, pinnedUser: data.pinnedUser ?? null });
        }
      })
      .catch(() => {});
  }, [league]);

  const activeAchievement =
    ACHIEVEMENT_RULES.find((a) => a.slug === celebratingSlug) ?? null;

  useEffect(() => {
    if (activeAchievement) fireConfetti(2200);
  }, [activeAchievement]);

  return (
    <Shell>
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        {toastMsg && (
          <Toast
            tone="success"
            title={toastMsg}
            onDismiss={() => setToastMsg(null)}
          />
        )}

        {/* Account sign-in banner if session is not active */}
        {isGuest && (
          <LummeoCard
            padding="md"
            variant="tinted"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <LumiMascot pose="wave" size={64} />
              <div>
                <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                  Hisobingizga kiring
                </p>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  XP, seriya va saqlangan so‘zlaringizni saqlash uchun tizimga
                  kiring yoki ro‘yxatdan o‘ting.
                </p>
              </div>
            </div>
            <Link
              href="/login?next=%2Fprofile"
              className="inline-flex min-h-11 items-center justify-center rounded-[14px] bg-[var(--lm-primary)] px-4 text-sm font-bold text-[var(--lm-on-primary)] shadow-[var(--lm-glow-primary)] hover:bg-[var(--lm-primary-hover)]"
            >
              Hisobga kirish
            </Link>
          </LummeoCard>
        )}

        {/* Profile Header + Share Progress Card */}
        <LummeoCard
          padding="lg"
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-full bg-[var(--lm-primary)] font-display text-2xl font-extrabold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                {displayName}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <StreakChip days={streakDays} />
                <XpChip xp={totalXp} />
                <Badge tone="indigo">{league} ligasi</Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <LummeoButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setEditNameInput(displayName);
                setEditOpen(true);
              }}
            >
              <LummeoIcon name="edit" className="size-4" />
              Profilni tahrirlash
            </LummeoButton>
            <LummeoButton
              size="sm"
              variant="amber"
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText(
                    `Lummeo: ${displayName} — ${streakDays} kunlik seriya, ${totalXp} XP! https://wortschatz-uz.vercel.app`,
                  );
                }
                setToastMsg(
                  "Natija kartasi nusxalandi! Do‘stlaringiz bilan ulashing.",
                );
              }}
            >
              <LummeoIcon name="share" className="size-4" />
              Natijani ulashish
            </LummeoButton>
            <Link
              href="/notifications"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[14px] px-3 text-xs font-extrabold text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)]"
            >
              <LummeoIcon name="bell" className="size-4" />
              Bildirishnomalar
            </Link>
            <Link
              href="/settings"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
            >
              <LummeoIcon name="settings" className="size-4" />
              Sozlamalar
            </Link>
          </div>
        </LummeoCard>

        {/* Daily Goal & Streak Screen (Freeze + Lost/Restore state) */}
        <div className="grid gap-4 md:grid-cols-2">
          <LummeoCard padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
                <LummeoIcon
                  name="target"
                  className="size-4 text-[var(--lm-primary)]"
                />
                Kunlik maqsad
              </h2>
              <span className="font-mono text-xs font-bold text-[var(--lm-primary)]">
                {todayMin} / {dailyGoalMin} daqiqa
              </span>
            </div>
            <ProgressBar
              value={Math.min(100, Math.round((todayMin / dailyGoalMin) * 100))}
              tone="primary"
            />
            <div className="flex gap-1.5 pt-1">
              {[5, 10, 20, 30].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDailyGoalMin(m)}
                  className={`min-h-[36px] flex-1 rounded-xl border text-xs font-bold cursor-pointer ${
                    dailyGoalMin === m
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
                  }`}
                >
                  {m} daq
                </button>
              ))}
            </div>
          </LummeoCard>

          <LummeoCard padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
                <LummeoIcon
                  name="flame"
                  className="size-4 text-[var(--lm-amber)]"
                />
                Seriya va Muzlatkich
              </h2>
              <Badge tone="amber">
                <span className="inline-flex items-center gap-1">
                  <LummeoIcon name="snowflake" className="size-3.5" />
                  {freezes} ta muzlatkich
                </span>
              </Badge>
            </div>
            {streakLostDemo ? (
              <div className="flex items-center justify-between gap-2 rounded-[14px] bg-[var(--lm-danger-soft)] p-3">
                <p className="text-xs font-bold text-[var(--lm-danger)]">
                  Seriya uzildi! Muzlatkich bilan tiklang.
                </p>
                <LummeoButton
                  size="sm"
                  variant="amber"
                  disabled={freezes <= 0}
                  onClick={() => {
                    setFreezes((f) => Math.max(0, f - 1));
                    setStreakLostDemo(false);
                    setStreakDays((d) => Math.max(1, d));
                    setToastMsg("Seriyangiz muvaffaqiyatli tiklandi!");
                  }}
                >
                  <LummeoIcon name="snowflake" className="size-3.5" />
                  Tiklash (1)
                </LummeoButton>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  Seriyangiz faol: <strong>{streakDays} kun</strong>. 1 kun
                  o‘tkazib yuborsangiz, muzlatkich uni himoya qiladi.
                </p>
                <button
                  type="button"
                  onClick={() => setStreakLostDemo(true)}
                  className="shrink-0 text-[11px] font-bold text-[var(--lm-ink-muted)] hover:underline cursor-pointer"
                >
                  Tiklashni sinash
                </button>
              </div>
            )}
          </LummeoCard>
        </div>

        {/* Badges & Achievements Carousel */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--lm-ink)]">
              <LummeoIcon
                name="award"
                className="size-5 text-[var(--lm-amber)]"
              />
              Yutuqlar va Nishonlar ({unlockedSlugs.length}/
              {ACHIEVEMENT_RULES.length})
            </h2>
            <Link
              href="/stats"
              className="text-xs font-bold text-[var(--lm-primary)] hover:underline"
            >
              Batafsil statistika →
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {ACHIEVEMENT_RULES.map((ach) => {
              const unlocked = unlockedSlugs.includes(ach.slug);
              return (
                <button
                  key={ach.slug}
                  type="button"
                  onClick={() => setCelebratingSlug(ach.slug)}
                  className={`flex min-w-[180px] shrink-0 flex-col items-center rounded-[20px] border p-4 text-center transition-transform hover:-translate-y-0.5 cursor-pointer ${
                    unlocked
                      ? "border-[var(--lm-amber)]/50 bg-[var(--lm-surface)] shadow-[var(--lm-shadow-card)]"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] opacity-65"
                  }`}
                >
                  <span
                    className={`grid size-12 place-items-center rounded-2xl ${
                      unlocked
                        ? "bg-[var(--lm-amber-soft)] text-[var(--lm-amber)]"
                        : "bg-[var(--lm-surface)] text-[var(--lm-ink-muted)]"
                    }`}
                    aria-hidden="true"
                  >
                    <LummeoIcon
                      name={unlocked ? "trophy" : "award"}
                      className="size-6"
                    />
                  </span>
                  <p className="mt-2 font-display text-sm font-bold text-[var(--lm-ink)]">
                    {ach.titleUz}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--lm-ink-muted)]">
                    +{ach.xpReward} XP
                  </p>
                  <Badge
                    tone={unlocked ? "success" : "neutral"}
                    className="mt-2"
                  >
                    {unlocked ? "Ochilgan" : "Jarayonda"}
                  </Badge>
                </button>
              );
            })}
          </div>
        </section>

        {/* Weekly Leaderboard (Bronza / Kumush / Oltin, Top 20, Current User Pinned) */}
        <LummeoCard padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--lm-ink)]">
                <LummeoIcon
                  name="trophy"
                  className="size-5 text-[var(--lm-amber)]"
                />
                Haftalik reyting (Top 20)
              </h2>
              <p className="text-xs text-[var(--lm-ink-muted)]">
                Har dushanba yangilanadi · Top 3 keyingi ligaga ko‘tariladi
              </p>
            </div>
            <SegmentedControl<LeagueTier>
              value={league}
              onChange={setLeague}
              options={[
                { value: "Bronza", label: "Bronza" },
                { value: "Kumush", label: "Kumush" },
                { value: "Oltin", label: "Oltin" },
              ]}
            />
          </div>

          <div className="divide-y divide-[var(--lm-border)]">
            {board.top.map((row) => (
              <div
                key={row.userId}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 ${
                  row.isCurrentUser
                    ? "rounded-xl bg-[var(--lm-primary-soft)] font-bold"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 text-center font-mono text-sm font-bold text-[var(--lm-ink-muted)]">
                    #{row.rank}
                  </span>
                  <span className="text-sm font-bold text-[var(--lm-ink)]">
                    {row.displayName} {row.isCurrentUser ? "(Siz)" : ""}
                  </span>
                  {row.isSample ? <Badge tone="neutral">Namuna</Badge> : null}
                </div>
                <span className="font-mono text-sm font-bold text-[var(--lm-primary)]">
                  {row.weeklyXp} XP
                </span>
              </div>
            ))}
          </div>
        </LummeoCard>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Profilni tahrirlash"
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setEditOpen(false)}>
              Bekor
            </LummeoButton>
            <LummeoButton
              loading={savingProfile}
              onClick={async () => {
                const nextName = editNameInput.trim();
                if (!nextName) return;
                if (!isGuest) {
                  setSavingProfile(true);
                  try {
                    const res = await fetch("/api/profile", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ display_name: nextName }),
                    });
                    if (!res.ok) {
                      setToastMsg(
                        "Profilni saqlab bo‘lmadi. Qaytadan urinib ko‘ring.",
                      );
                      return;
                    }
                    await refresh();
                  } finally {
                    setSavingProfile(false);
                  }
                } else {
                  setCustomDisplayName(nextName);
                }
                setEditOpen(false);
                setToastMsg("Profil ma’lumotlari saqlandi ✓");
              }}
            >
              Saqlash
            </LummeoButton>
          </>
        }
      >
        <Input
          label="Ko‘rinadigan ism"
          value={editNameInput}
          onChange={(e) => setEditNameInput(e.target.value)}
        />
      </Modal>

      {/* Achievement Unlocked Popup */}
      <Modal
        open={Boolean(activeAchievement)}
        onClose={() => setCelebratingSlug(null)}
        title={activeAchievement ? activeAchievement.titleUz : ""}
        description={activeAchievement?.descriptionUz}
        footer={
          <LummeoButton fullWidth onClick={() => setCelebratingSlug(null)}>
            Ajoyib!
          </LummeoButton>
        }
      >
        <div className="flex flex-col items-center text-center space-y-2 py-2">
          <LumiMascot pose="trophy" size={100} />
          {activeAchievement && (
            <Badge tone="amber">+{activeAchievement.xpReward} XP mukofot</Badge>
          )}
        </div>
      </Modal>
    </Shell>
  );
}
