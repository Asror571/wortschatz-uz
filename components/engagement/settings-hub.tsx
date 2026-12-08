"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import { clearPanelEntered } from "@/lib/auth/panel-gate";
import {
  loadDownloadedLessonIds,
  toggleDownloadedLesson,
} from "@/lib/roadmap/progress-store";
import type { ThemeMode } from "@/packages/ui-tokens";
import {
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Modal,
  SegmentedControl,
  Textarea,
  ThemeSwitcher,
  Toast,
} from "@/components/lummeo";

const SETTINGS_KEY = "lummeo_user_settings_v1";

interface UserSettingsState {
  dailyGoal: number;
  reminderTime: string;
  uiLang: "uz" | "ru" | "en";
  translationLang: "uz" | "ru" | "en";
  sound: boolean;
  haptics: boolean;
  speechSpeed: "0.75" | "1.0";
  autoplayAudio: boolean;
}

const DEFAULT_SETTINGS: UserSettingsState = {
  dailyGoal: 10,
  reminderTime: "19:00",
  uiLang: "uz",
  translationLang: "uz",
  sound: true,
  haptics: true,
  speechSpeed: "1.0",
  autoplayAudio: true,
};

export function SettingsHub() {
  const router = useRouter();
  const [settings, setSettings] = useState<UserSettingsState>(DEFAULT_SETTINGS);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [downloads, setDownloads] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busyDelete, setBusyDelete] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(SETTINGS_KEY);
        if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      } catch {
        // ignore
      }
      const docTheme = document.documentElement.dataset.theme;
      if (docTheme === "dark" || docTheme === "system") setTheme(docTheme);
      setDownloads(loadDownloadedLessonIds());
    });
  }, []);

  function updateSetting<K extends keyof UserSettingsState>(
    key: K,
    value: UserSettingsState[K],
  ) {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (key === "uiLang") {
        document.cookie = `wortschatz_locale=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
        router.refresh();
      }
      return next;
    });
  }

  async function handleLogout() {
    clearPanelEntered();
    await fetch("/auth/logout", { method: "POST" }).catch(() => {});
    window.location.assign("/welcome");
  }

  async function handleDeleteAccount() {
    setBusyDelete(true);
    try {
      const res = await fetch("/api/account/delete", { method: "DELETE" });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setToastMsg(
          body.error || "Hisobni o‘chirib bo‘lmadi. Qaytadan urinib ko‘ring.",
        );
        return;
      }
      clearPanelEntered();
      window.localStorage.clear();
      setDeleteOpen(false);
      window.location.assign("/welcome");
    } catch {
      setToastMsg("Tarmoq xatosi. Qaytadan urinib ko‘ring.");
    } finally {
      setBusyDelete(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-6 pb-12">
        <div>
          <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            <span className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
              <LummeoIcon name="settings" className="size-5" />
            </span>
            Sozlamalar
          </h1>
          <p className="text-sm text-[var(--lm-ink-secondary)]">
            Mavzu, til, audio, oflayn yuklamalar, ma’lumotlar eksporti va hisob
          </p>
        </div>

        {toastMsg && (
          <Toast
            tone="success"
            title={toastMsg}
            onDismiss={() => setToastMsg(null)}
          />
        )}

        {/* Theme & Languages */}
        <LummeoCard padding="md" className="space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
            Ko‘rinish va Tillar
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[var(--lm-ink-secondary)]">
              Mavzu (Light / Dark / Avto)
            </span>
            <ThemeSwitcher value={theme} onChange={setTheme} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[var(--lm-ink-secondary)]">
              Interfeys tili
            </span>
            <SegmentedControl
              value={settings.uiLang}
              onChange={(v) => updateSetting("uiLang", v)}
              options={[
                { value: "uz", label: "O‘zbek" },
                { value: "ru", label: "Русский" },
                { value: "en", label: "English" },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[var(--lm-ink-secondary)]">
              Asosiy tarjima tili
            </span>
            <SegmentedControl
              value={settings.translationLang}
              onChange={(v) => updateSetting("translationLang", v)}
              options={[
                { value: "uz", label: "UZ" },
                { value: "ru", label: "RU" },
                { value: "en", label: "EN" },
              ]}
            />
          </div>
        </LummeoCard>

        {/* Daily Goal, Reminders, Sound, Haptics, Speech Speed, Autoplay */}
        <LummeoCard padding="md" className="space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
            O‘rganish va Audio
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-bold text-[var(--lm-ink-secondary)]">
              Kunlik maqsad (daqiqa)
              <select
                value={settings.dailyGoal}
                onChange={(e) => updateSetting("dailyGoal", Number(e.target.value))}
                className="min-h-[44px] rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3 text-sm font-bold text-[var(--lm-ink)]"
              >
                {[5, 10, 20, 30].map((m) => (
                  <option key={m} value={m}>
                    {m} daqiqa / kun
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-bold text-[var(--lm-ink-secondary)]">
              Eslatma vaqti
              <select
                value={settings.reminderTime}
                onChange={(e) => updateSetting("reminderTime", e.target.value)}
                className="min-h-[44px] rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3 text-sm font-bold text-[var(--lm-ink)]"
              >
                {["08:00", "13:00", "19:00", "21:00", "O‘chirish"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[var(--lm-ink-secondary)]">
              Talaffuz tezligi
            </span>
            <SegmentedControl
              value={settings.speechSpeed}
              onChange={(v) => updateSetting("speechSpeed", v)}
              options={[
                { value: "0.75", label: "0.75x Sekin" },
                { value: "1.0", label: "1.0x Oddiy" },
              ]}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                ["sound", "volume", "Ovoz effektlari"],
                ["haptics", "vibrate", "Vibratsiya"],
                ["autoplayAudio", "play", "Avto-audio"],
              ] as const
            ).map(([key, icon, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={settings[key]}
                onClick={() => updateSetting(key, !settings[key])}
                className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[14px] border px-3 text-xs font-bold cursor-pointer ${
                  settings[key]
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)]"
                }`}
              >
                <LummeoIcon name={icon} className="size-4" />
                <span>
                  {label}: {settings[key] ? "Yoqilgan" : "O‘chiq"}
                </span>
              </button>
            ))}
          </div>
        </LummeoCard>

        {/* Offline Downloads Manager */}
        <LummeoCard padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="download" className="size-4 text-[var(--lm-primary)]" />
              Oflayn yuklamalar ({downloads.length})
            </h2>
            <Link
              href="/roadmap"
              className="text-xs font-bold text-[var(--lm-primary)] hover:underline"
            >
              Dars yuklash →
            </Link>
          </div>
          {downloads.length === 0 ? (
            <p className="text-xs text-[var(--lm-ink-muted)]">
              Hozircha oflayn yuklangan darslar yo‘q. Yo‘l xaritasidan istalgan
              darsni oflayn yuklashingiz mumkin.
            </p>
          ) : (
            <div className="space-y-2">
              {downloads.map((id) => (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 py-2"
                >
                  <span className="font-mono text-xs font-bold text-[var(--lm-ink)]">
                    {id}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDownloads(toggleDownloadedLesson(id))}
                    className="text-xs font-bold text-[var(--lm-danger)] hover:underline cursor-pointer"
                  >
                    O‘chirish
                  </button>
                </div>
              ))}
            </div>
          )}
        </LummeoCard>

        {/* Community, Privacy, Feedback & JSON Data Export */}
        <LummeoCard padding="md" className="space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
            Ma’lumotlar, Hamjamiyat va Fikr-mulohaza
          </h2>
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/account/export"
              download="lummeo-export.json"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-4 text-xs font-bold text-[var(--lm-ink)] hover:bg-[var(--lm-surface-muted)]"
            >
              <LummeoIcon name="download" className="size-4" />
              Ma’lumotlarni eksport (JSON)
            </a>
            <Link
              href="/roadmap-vote"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-4 text-xs font-bold text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)]"
            >
              <LummeoIcon name="vote" className="size-4" />
              Roadmap va So‘rov
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] border border-[var(--lm-border)] px-4 text-xs font-bold text-[var(--lm-ink-secondary)]"
            >
              <LummeoIcon name="shield" className="size-4" />
              Maxfiylik siyosati
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] border border-[var(--lm-border)] px-4 text-xs font-bold text-[var(--lm-ink-secondary)]"
            >
              <LummeoIcon name="book" className="size-4" />
              Ilova haqida
            </Link>
          </div>

          <div className="space-y-2 pt-2">
            <Textarea
              label="Taklif yoki fikr qoldirish"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              maxChars={500}
              placeholder="Lummeo’ni yaxshilash bo‘yicha fikringizni yozing..."
            />
            <LummeoButton
              size="sm"
              variant="secondary"
              disabled={!feedback.trim()}
              onClick={() => {
                const trimmed = feedback.trim();
                try {
                  const prev = JSON.parse(
                    window.localStorage.getItem("lummeo_feedback_log_v1") ?? "[]",
                  ) as Array<{ text: string; createdAt: string }>;
                  window.localStorage.setItem(
                    "lummeo_feedback_log_v1",
                    JSON.stringify([
                      { text: trimmed, createdAt: new Date().toISOString() },
                      ...prev.slice(0, 19),
                    ]),
                  );
                } catch {
                  // ignore storage errors
                }
                void fetch("/api/analytics", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: "settings_feedback_submitted",
                    props: { length: trimmed.length, text: trimmed.slice(0, 300) },
                  }),
                }).catch(() => {});
                setFeedback("");
                setToastMsg("Fikringiz uchun rahmat! Jamoamiz ko‘rib chiqadi.");
              }}
            >
              Yuborish
            </LummeoButton>
          </div>
        </LummeoCard>

        {/* Account Actions: Logout & Hard Delete */}
        <LummeoCard padding="md" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge tone="neutral">Hisob boshqaruvi</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <LummeoButton
              size="sm"
              variant="secondary"
              onClick={() => void handleLogout()}
            >
              Chiqish (Logout)
            </LummeoButton>
            <LummeoButton
              size="sm"
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
            >
              Hisobni butunlay o‘chirish
            </LummeoButton>
          </div>
        </LummeoCard>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Hisobni butunlay o‘chirasizmi?"
        description="Bu amalni ortga qaytarib bo‘lmaydi. Barcha XP, darslar, guruhlar va insholar o‘chiriladi."
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setDeleteOpen(false)}>
              Bekor qilish
            </LummeoButton>
            <LummeoButton
              variant="destructive"
              loading={busyDelete}
              onClick={() => void handleDeleteAccount()}
            >
              Ha, butunlay o‘chirish
            </LummeoButton>
          </>
        }
      />
    </Shell>
  );
}
