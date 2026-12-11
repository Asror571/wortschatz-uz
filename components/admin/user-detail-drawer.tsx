"use client";

import { useEffect, useState } from "react";
import { LummeoIcon } from "@/components/lummeo";
import { Button } from "@/components/ui/button";
import type { AdminUserRow } from "./platform-admin";

interface UserActivityPayload {
  xpEvents: Array<{
    id: string;
    type: string;
    source_type: string;
    amount: number;
    created_at: string;
  }>;
  dailyStats: Array<{
    date: string;
    xp: number;
    new_words: number;
    reviews: number;
    minutes: number;
  }>;
  trackedWords: number;
  masteredWords: number;
  essaysCount: number;
  testsSolved: number;
  gamesPlayed: number;
  gamesByMode: Record<string, number>;
}

const GOAL_LABELS: Record<string, string> = {
  ausbildung: "Ausbildung / Kasb",
  studium: "Universitet (Studium)",
  arbeit: "Germaniyada ish",
  alltag: "Kundalik hayot",
  goethe: "Goethe / TestDaF imtihoni",
};

export function UserDetailDrawer({
  user,
  onClose,
  onPatchUser,
  onNotify,
}: {
  user: AdminUserRow | null;
  onClose: () => void;
  onPatchUser: (
    userId: string,
    patch: {
      role?: string;
      is_blocked?: boolean;
      grantXp?: number;
      grantFreeze?: number;
    },
  ) => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [activity, setActivity] = useState<UserActivityPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [dmText, setDmText] = useState("");
  const [sendingDm, setSendingDm] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    queueMicrotask(() => {
      if (active) {
        setLoading(true);
        setActivity(null);
        setDmText("");
      }
    });
    fetch(`/api/admin/users/${user.id}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: UserActivityPayload | null) => {
        if (active && data) setActivity(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const copyValue = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      onNotify(`${label} nusxalandi: ${val}`);
    } catch {
      onNotify("Nusxalab bo‘lmadi.");
    }
  };

  const runQuickAction = async (
    patch: {
      role?: string;
      is_blocked?: boolean;
      grantXp?: number;
      grantFreeze?: number;
    },
    successText: string,
  ) => {
    setActionBusy(true);
    try {
      await onPatchUser(user.id, patch);
      onNotify(successText);
    } finally {
      setActionBusy(false);
    }
  };

  const sendTelegramDm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dmText.trim()) return;
    setSendingDm(true);
    try {
      const res = await fetch("/api/admin/telegram-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, text: dmText.trim() }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        onNotify(json.error ?? "Xabar yuborib bo‘lmadi.");
        return;
      }
      setDmText("");
      onNotify("Telegram xabar yuborildi!");
    } finally {
      setSendingDm(false);
    }
  };

  const realEmail =
    user.email && !/^tg_\d+@telegram\./i.test(user.email) ? user.email : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        aria-label="Foydalanuvchi profili"
        className="flex h-full w-full max-w-lg flex-col border-l border-[var(--line)] bg-[var(--card)] text-[var(--text)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] p-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-extrabold">
                {user.display_name || "Ism kiritilmagan"}
              </h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  user.is_blocked
                    ? "bg-rose-500/15 text-rose-500"
                    : "bg-emerald-500/15 text-emerald-500"
                }`}
              >
                {user.is_blocked ? "Bloklangan" : "Faol"}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <button
                type="button"
                onClick={() => void copyValue("User ID", user.id)}
                className="inline-flex items-center gap-1 rounded bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[11px] hover:text-[var(--text)]"
              >
                {user.id.slice(0, 12)}…
                <LummeoIcon name="clipboard" className="size-3" />
              </button>
              <span>
                Ro‘yxat: {new Date(user.created_at).toLocaleDateString("uz-UZ")}
              </span>
              {user.last_sign_in_at ? (
                <span>
                  · Kirish:{" "}
                  {new Date(user.last_sign_in_at).toLocaleDateString("uz-UZ")}
                </span>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="grid size-9 place-items-center rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <LummeoIcon name="close" className="size-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Contact Channels */}
          <section className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Aloqa va Kirish kanallari
            </h3>
            <div className="flex flex-wrap gap-2">
              {user.phone ? (
                <button
                  type="button"
                  onClick={() => void copyValue("Telefon raqam", user.phone!)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-500 hover:bg-emerald-500/20"
                >
                  <LummeoIcon name="smartphone" className="size-3.5" />
                  {user.phone}
                  <LummeoIcon name="clipboard" className="size-3 opacity-75" />
                </button>
              ) : null}

              {user.username ? (
                <a
                  href={`https://t.me/${user.username.replace(/^@+/, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-500 hover:underline"
                >
                  @{user.username.replace(/^@+/, "")}
                  <LummeoIcon name="link" className="size-3" />
                </a>
              ) : null}

              {realEmail ? (
                <button
                  type="button"
                  onClick={() => void copyValue("Email", realEmail)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold"
                >
                  {realEmail}
                </button>
              ) : null}

              {user.telegram_id ? (
                <span className="inline-flex items-center rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] tabular-nums">
                  TG ID: {user.telegram_id}
                </span>
              ) : null}
            </div>
          </section>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Jami XP", val: user.xp.totalXp },
              { label: "Seriya", val: `${user.streak.currentDays}k` },
              { label: "Muzlatish", val: user.streak.freezeCount },
              {
                label: "So‘zlar / Insho",
                val: activity
                  ? `${activity.masteredWords}/${activity.essaysCount}`
                  : "…",
              },
              {
                label: "Testlar yechgan",
                val: activity ? activity.testsSolved : "…",
              },
              {
                label: "O‘yinlar o‘ynagan",
                val: activity ? activity.gamesPlayed : "…",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 text-center"
              >
                <div className="text-[10px] font-bold uppercase text-[var(--muted)]">
                  {item.label}
                </div>
                <div className="mt-1 text-base font-extrabold tabular-nums">
                  {item.val}
                </div>
              </div>
            ))}
          </div>

          {/* Onboarding Answers */}
          <section className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Onboarding ma’lumotlari
            </h3>
            {user.onboarding.completed ? (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[var(--muted)]">Daraja: </span>
                  <span className="font-bold">
                    {user.onboarding.cefrLevel || "A0"}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Maqsad: </span>
                  <span className="font-bold">
                    {GOAL_LABELS[user.onboarding.goal ?? ""] ??
                      user.onboarding.goal ??
                      "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Kunlik reja: </span>
                  <span className="font-bold">
                    {user.onboarding.dailyGoalMinutes ?? 10} daq
                  </span>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Eslatma: </span>
                  <span className="font-bold">
                    {user.onboarding.reminderTime || "Yo‘q"}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs font-semibold text-amber-500">
                Onboarding hali tugallanmagan.
              </p>
            )}
          </section>

          {/* Founder Support Quick Actions */}
          <section className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Tezkor qo‘llab-quvvatlash (Founder Tools)
            </h3>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={actionBusy}
                onClick={() =>
                  void runQuickAction(
                    { grantXp: 25 },
                    "+25 XP bonus foydalanuvchiga qo‘shildi!",
                  )
                }
              >
                +25 XP bonus
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={actionBusy}
                onClick={() =>
                  void runQuickAction(
                    { grantFreeze: 1 },
                    "+1 Seriya muzlatish (freeze) qo‘shildi!",
                  )
                }
              >
                +1 Muzlatish
              </Button>
              <Button
                size="sm"
                variant={user.is_blocked ? "success3d" : "danger3d"}
                disabled={actionBusy}
                onClick={() =>
                  void runQuickAction(
                    { is_blocked: !user.is_blocked },
                    user.is_blocked
                      ? "Foydalanuvchi blokdan chiqarildi."
                      : "Foydalanuvchi bloklandi.",
                  )
                }
              >
                {user.is_blocked ? "Blokdan ochish" : "Bloklash"}
              </Button>
            </div>
          </section>

          {/* Direct Telegram Bot DM */}
          {user.telegram_id ? (
            <section className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Telegram Bot orqali shaxsiy xabar
              </h3>
              <form onSubmit={sendTelegramDm} className="space-y-2">
                <textarea
                  rows={2}
                  value={dmText}
                  onChange={(e) => setDmText(e.target.value)}
                  placeholder="Masalan: Salom! Bugungi 5 daqiqalik nemischa mashqingiz sizni kutmoqda..."
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] p-2.5 text-xs outline-none focus:border-indigo-500"
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    variant="primary3d"
                    disabled={sendingDm || dmText.trim().length < 2}
                  >
                    {sendingDm ? "Yuborilmoqda..." : "Telegramga yuborish"}
                  </Button>
                </div>
              </form>
            </section>
          ) : null}

          {/* Recent XP Events & Daily Stats */}
          <section className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              So‘nggi faollik tarixi
            </h3>
            {loading ? (
              <p className="text-xs text-[var(--muted)]">Yuklanmoqda...</p>
            ) : !activity ||
              (activity.xpEvents.length === 0 &&
                activity.dailyStats.length === 0) ? (
              <p className="text-xs text-[var(--muted)]">
                Hozircha XP yoki kunlik faollik yozuvlari yo‘q.
              </p>
            ) : (
              <div className="space-y-2">
                {activity.xpEvents.slice(0, 8).map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-bold">{ev.source_type}</span>
                      <span className="ml-1.5 text-[11px] text-[var(--muted)]">
                        ({ev.type})
                      </span>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="font-extrabold text-amber-500">
                        +{ev.amount} XP
                      </span>
                      <div className="text-[10px] text-[var(--muted)]">
                        {new Date(ev.created_at).toLocaleDateString("uz-UZ")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
