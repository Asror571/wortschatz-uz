"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/design/brand";
import { LummeoIcon } from "@/components/lummeo";
import { Button } from "@/components/ui/button";
import { useThemeMode } from "@/lib/preferences/use-theme-mode";
import { UserDetailDrawer } from "./user-detail-drawer";
import { ContentWorkbench } from "./workbench";
import { BotUsersPanel } from "./bot-users-panel";
import { TelegramChannelPanel } from "./telegram-channel-panel";

export interface AdminUserRow {
  id: string;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  username: string | null;
  telegram_id: number | null;
  auth_provider: string;
  role: string;
  avatar_url: string | null;
  is_blocked: boolean;
  created_at: string;
  last_sign_in_at: string | null;
  onboarding: {
    completed: boolean;
    goal: string | null;
    cefrLevel: string | null;
    dailyGoalMinutes: number | null;
    reminderTime: string | null;
  };
  xp: {
    totalXp: number;
    level: number;
  };
  streak: {
    currentDays: number;
    longestDays: number;
    freezeCount: number;
    lastActiveDate: string | null;
  };
  completedLessons: number;
}

interface AuditLogRow {
  id: string;
  actor_id: string | null;
  table_name: string;
  row_id: string | null;
  operation: string;
  created_at: string;
}

interface AdminKpis {
  totalUsers: number;
  activeToday: number;
  active7d?: number;
  stickyRate?: number;
  phoneUsers: number;
  telegramUsers: number;
  googleUsers: number;
  emailUsers: number;
  onboardedCount: number;
  pendingOnboardingCount: number;
  activatedUsers?: number;
  retainedUsers?: number;
  churnRiskUsers?: number;
  blockedUsers: number;
  publishedWords: number;
  totalXpSum: number;
  avgStreak: number;
  completedLessonsTotal: number;
  openReportsCount?: number;
  essaysCount?: number;
  featureRequestsCount?: number;
}

interface AdminAnalytics {
  levelCounts: Record<string, number>;
  goalCounts: Record<string, number>;
  providerCounts: Record<string, number>;
  dailySignups: Array<{ date: string; count: number }>;
  dailySeries?: Array<{
    date: string;
    signups: number;
    activeUsers: number;
    xp: number;
  }>;
  topLearners?: Array<{
    id: string;
    display_name: string | null;
    username: string | null;
    phone: string | null;
    xp: number;
    streak: number;
    cefrLevel: string | null;
  }>;
  funnel?: {
    registered: number;
    onboarded: number;
    activated: number;
    retained: number;
  };
  notifications?: {
    total: number;
    delivered: number;
    clicked: number;
    returned: number;
    blocked: number;
    failed: number;
    ctrPct: number;
    returnPct: number;
    byType: Record<string, number>;
    recentLogs: Array<{
      id: string;
      user_id: string;
      type: string;
      variant: number;
      status: string;
      sent_at: string;
      clicked_at: string | null;
      returned_at: string | null;
      error_code: string | null;
    }>;
  };
}

interface AdminFeedback {
  openReports: Array<{
    id: string;
    reason: string;
    comment: string | null;
    status: string;
    created_at: string;
  }>;
  featureRequests: Array<{
    id: string;
    title_uz: string;
    status: string;
    votes_count: number;
    created_at: string;
  }>;
}

const GOAL_LABELS: Record<string, string> = {
  ausbildung: "Ausbildung / Kasb",
  studium: "Universitet (Studium)",
  arbeit: "Germaniyada ish",
  alltag: "Kundalik hayot",
  goethe: "Goethe / TestDaF imtihoni",
  Belgilanmagan: "Belgilanmagan",
};

const PROVIDER_LABELS: Record<string, string> = {
  phone: "Telefon (SMS)",
  google: "Google",
  telegram: "Telegram",
  email: "Email",
};

const SEGMENT_CHIPS = [
  { key: "all", label: "Barchasi" },
  { key: "has_phone", label: "Telefon bor" },
  { key: "has_tg_username", label: "Telegram @username" },
  { key: "active_xp", label: "Faol (XP > 0)" },
  { key: "churn_risk", label: "Churn xavfi (3+ kun)" },
  { key: "pending_onboarding", label: "Onboarding yo‘q" },
] as const;

function escapeCsvCell(value: unknown): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function PlatformAdmin() {
  const { theme, toggleTheme } = useThemeMode();

  const [tab, setTab] = useState<"users" | "onboarding" | "logs" | "content">(
    "users",
  );
  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [feedback, setFeedback] = useState<AdminFeedback | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [provider, setProvider] = useState("all");
  const [onboardingFilter, setOnboardingFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [segment, setSegment] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const [tmaStatus, setTmaStatus] = useState<string | null>(null);
  const [reengageStatus, setReengageStatus] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const fetchAdminData = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (provider !== "all") params.set("provider", provider);
    if (onboardingFilter !== "all") params.set("onboarding", onboardingFilter);
    if (roleFilter !== "all") params.set("role", roleFilter);
    if (segment !== "all") params.set("segment", segment);
    if (sort !== "newest") params.set("sort", sort);

    const res = await fetch(`/api/admin/users?${params.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as {
      kpis: AdminKpis;
      analytics: AdminAnalytics;
      feedback?: AdminFeedback;
      users: AdminUserRow[];
      auditLogs: AuditLogRow[];
    };
  }, [q, provider, onboardingFilter, roleFilter, segment, sort]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const json = await fetchAdminData();
      setKpis(json.kpis);
      setAnalytics(json.analytics);
      setFeedback(json.feedback ?? null);
      setUsers(json.users);
      setLogs(json.auditLogs);
    } catch {
      setError("Admin ma’lumotlarini yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, [fetchAdminData]);

  useEffect(() => {
    if (tab === "content") return;
    let active = true;
    fetchAdminData()
      .then((json) => {
        if (!active) return;
        setKpis(json.kpis);
        setAnalytics(json.analytics);
        setFeedback(json.feedback ?? null);
        setUsers(json.users);
        setLogs(json.auditLogs);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError("Admin ma’lumotlarini yuklashda xatolik yuz berdi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab, fetchAdminData]);

  const updateUser = async (
    userId: string,
    patch: {
      role?: string;
      is_blocked?: boolean;
      grantXp?: number;
      grantFreeze?: number;
    },
  ) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...patch }),
      });
      if (!res.ok) throw new Error("update_failed");
      await loadData();
    } catch {
      setError("Foydalanuvchini yangilab bo‘lmadi.");
    }
  };

  const setupTelegramBot = async () => {
    setTmaStatus("Sozlanmoqda...");
    try {
      const res = await fetch("/api/telegram/setup", { method: "POST" });
      if (!res.ok) throw new Error("setup_failed");
      setTmaStatus("Telegram Mini App Menu Button va Webhook sozlandi!");
    } catch {
      setTmaStatus("Telegram sozlashda xatolik (token/secret tekshiring).");
    }
  };

  const triggerReengagement = async (ignoreQuietHours = false) => {
    setReengageStatus("Yuborilmoqda...");
    try {
      const res = await fetch("/api/cron/telegram-reengagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ignoreQuietHours }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        skippedReason?: string;
        sent?: number;
        blocked?: number;
        failed?: number;
        scanned?: number;
      };
      if (!res.ok) throw new Error("reengage_failed");
      if (data.skippedReason === "quiet_hours") {
        setReengageStatus(
          "Tinch soatlar (22:00–08:00 UTC+5) — yuborish pauzada.",
        );
      } else if (data.skippedReason === "missing_bot_token") {
        setReengageStatus("Serverda TELEGRAM_BOT_TOKEN sozlanmagan.");
      } else {
        setReengageStatus(
          `Tekshirildi: ${data.scanned ?? 0} · Yuborildi: ${data.sent ?? 0} · Bloklangan: ${data.blocked ?? 0} · Xato: ${data.failed ?? 0}`,
        );
        await loadData();
      }
    } catch {
      setReengageStatus("Qaytarish xabarlarini yuborib bo‘lmadi.");
    }
  };

  const exportCsv = () => {
    const header = [
      "ID",
      "Ism",
      "Telefon",
      "Telegram Username",
      "Email",
      "TG ID",
      "Provayder",
      "Rol",
      "Onboarding",
      "Maqsad",
      "Daraja",
      "Kunlik Reja (daq)",
      "Jami XP",
      "Seriya (kun)",
      "Eng uzun seriya",
      "Tugatgan darslar",
      "Ro'yxatdan o'tgan sana",
    ];
    const rows = users.map((u) => [
      u.id,
      u.display_name ?? "",
      u.phone ?? "",
      u.username ? `@${u.username.replace(/^@+/, "")}` : "",
      u.email && !/^tg_\d+@telegram\./i.test(u.email) ? u.email : "",
      u.telegram_id ?? "",
      u.auth_provider,
      u.role,
      u.onboarding.completed ? "Tugallangan" : "Jarayonda",
      u.onboarding.goal ?? "",
      u.onboarding.cefrLevel ?? "",
      u.onboarding.dailyGoalMinutes ?? "",
      u.xp.totalXp,
      u.streak.currentDays,
      u.streak.longestDays,
      u.completedLessons,
      u.created_at,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lummeo-users-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify(`${users.length} ta qator CSV yuklandi`);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      window.location.assign("/admin/login");
    }
  };

  const selectedUser = selectedUserId
    ? (users.find((u) => u.id === selectedUserId) ?? null)
    : null;

  const onboardingRate =
    kpis && kpis.totalUsers > 0
      ? Math.round((kpis.onboardedCount / kpis.totalUsers) * 100)
      : 0;

  const activationRate =
    kpis && kpis.totalUsers > 0
      ? Math.round(
          ((kpis.activatedUsers ?? 0) / Math.max(1, kpis.totalUsers)) * 100,
        )
      : 0;

  const maxDailyActive = Math.max(
    1,
    ...(analytics?.dailySeries ?? []).map((d) =>
      Math.max(d.activeUsers, d.signups),
    ),
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Toast Notification */}
      {toastMsg ? (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-2xl border border-indigo-500/30 bg-[var(--card)] px-4 py-3 text-xs font-bold shadow-lg"
        >
          {toastMsg}
        </div>
      ) : null}

      {/* User 360° Slide-Over Drawer */}
      <UserDetailDrawer
        user={selectedUser}
        onClose={() => setSelectedUserId(null)}
        onPatchUser={updateUser}
        onNotify={notify}
      />

      {/* Dedicated Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--card)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <BrandMark />
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-primary)]">
              <LummeoIcon name="shield" className="size-3.5" />
              Founder Command Center
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/stats"
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-indigo-500/40"
            >
              Kontent statistikasi
            </Link>
            <Link
              href="/admin/review"
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-indigo-500/40"
            >
              Tekshiruv navbati
            </Link>
            <Link
              href="/admin/curriculum"
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-indigo-500/40"
            >
              Kurslar
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
            >
              Saytga o‘tish
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Mavzuni o‘zgartirish"
              className="flex size-9 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
            >
              <LummeoIcon
                name={theme === "dark" ? "sun" : "moon"}
                className="size-4"
              />
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-500/15 disabled:opacity-60"
            >
              {loggingOut ? "Chiqilmoqda..." : "Chiqish"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Page Heading + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--indigo)]">
              LUMMEO GROWTH &amp; PRODUCT OPERATIONS
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Platforma Boshqaruvi va Statistika
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["users", "Ro‘yxatdan o‘tganlar"],
                ["onboarding", "Tahlil & Voronka"],
                ["logs", "TMA & Audit Log"],
                ["content", "Lug‘at Kontenti"],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                size="sm"
                variant={tab === key ? "primary3d" : "ghost"}
                onClick={() => setTab(key)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {tab === "content" ? (
          <ContentWorkbench />
        ) : (
          <>
            {/* Top 6 Founder KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                {
                  label: "DAU/WAU",
                  value: kpis?.activeToday ?? "—",
                  sub: kpis
                    ? `Jami: ${kpis.totalUsers} · 7k: ${kpis.active7d ?? 0} (${kpis.stickyRate ?? 0}%)`
                    : "Yuklanmoqda",
                  icon: "user" as const,
                  accent: "text-indigo-500 bg-indigo-500/10",
                },
                {
                  label: "Aloqa bazasi",
                  value: kpis?.phoneUsers ?? "—",
                  sub: kpis
                    ? `TG: ${kpis.telegramUsers} · Google: ${kpis.googleUsers}`
                    : "Telefon / TG",
                  icon: "smartphone" as const,
                  accent: "text-emerald-500 bg-emerald-500/10",
                },
                {
                  label: "Aktivatsiya & Churn",
                  value: kpis ? `${activationRate}%` : "—",
                  sub: kpis
                    ? `Onb: ${onboardingRate}% · Xavf: ${kpis.churnRiskUsers ?? 0}`
                    : "Voronka",
                  icon: "target" as const,
                  accent: "text-violet-500 bg-violet-500/10",
                },
                {
                  label: "Jami XP & Darslar",
                  value: kpis ? kpis.totalXpSum.toLocaleString() : "—",
                  sub: kpis
                    ? `Tugallangan dars: ${kpis.completedLessonsTotal}`
                    : "Faollik",
                  icon: "bolt" as const,
                  accent: "text-amber-500 bg-amber-500/10",
                },
                {
                  label: "O‘rtacha seriya",
                  value: kpis ? `${kpis.avgStreak} kun` : "—",
                  sub: kpis
                    ? `Qaytganlar: ${kpis.retainedUsers ?? 0}`
                    : "Kunlik ritm",
                  icon: "flame" as const,
                  accent: "text-orange-500 bg-orange-500/10",
                },
                {
                  label: "Kontent & AI Insho",
                  value: kpis?.publishedWords ?? "—",
                  sub: kpis
                    ? `Insho: ${kpis.essaysCount ?? 0} · Shikoyat: ${kpis.openReportsCount ?? 0}`
                    : "Lug‘at bazasi",
                  icon: "book" as const,
                  accent: "text-sky-500 bg-sky-500/10",
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold text-[var(--muted)]">
                      {kpi.label}
                    </p>
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-lg ${kpi.accent}`}
                    >
                      <LummeoIcon name={kpi.icon} className="size-3.5" />
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {kpi.sub}
                  </p>
                </div>
              ))}
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm font-medium text-rose-500"
              >
                {error}
              </div>
            ) : null}

            {tab === "users" ? (
              <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
                {/* Quick Segment Pills */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {SEGMENT_CHIPS.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => setSegment(chip.key)}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                          segment === chip.key
                            ? "bg-indigo-600 text-white"
                            : "border border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void loadData()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold hover:border-indigo-500/40"
                    >
                      <LummeoIcon name="refresh" className="size-3.5" />
                      Yangilash
                    </button>
                    <button
                      type="button"
                      onClick={exportCsv}
                      disabled={users.length === 0}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold hover:border-indigo-500/40 disabled:opacity-50"
                    >
                      <LummeoIcon name="download" className="size-3.5" />
                      CSV ({users.length})
                    </button>
                  </div>
                </div>

                {/* Search, Filters & Sort */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[230px]">
                    <LummeoIcon
                      name="search"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--muted)]"
                    />
                    <input
                      type="search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Ism, +998 raqam, @username, TG ID..."
                      className="min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] pl-10 pr-4 text-sm text-[var(--text)] outline-none focus:border-indigo-500"
                    />
                  </div>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="all">Barcha usullar</option>
                    <option value="phone">Telefon (SMS)</option>
                    <option value="telegram">Telegram</option>
                    <option value="google">Google</option>
                    <option value="email">Email</option>
                  </select>
                  <select
                    value={onboardingFilter}
                    onChange={(e) => setOnboardingFilter(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="all">Barcha onboarding</option>
                    <option value="completed">Onboarding tugagan</option>
                    <option value="pending">Tugallanmagan</option>
                  </select>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="all">Barcha rollar</option>
                    <option value="learner">O‘quvchi</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="newest">Saralash: Eng yangi</option>
                    <option value="xp">Saralash: Eng ko‘p XP</option>
                    <option value="streak">Saralash: Eng uzun seriya</option>
                    <option value="lessons">Saralash: Darslar soni</option>
                  </select>
                </div>

                {/* Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[940px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--line)] text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                        <th className="py-3 pr-4">Foydalanuvchi</th>
                        <th className="py-3 pr-4">
                          Telefon / Username / Aloqa
                        </th>
                        <th className="py-3 pr-4">
                          Onboarding maqsadi &amp; daraja
                        </th>
                        <th className="py-3 pr-4">XP &amp; Seriya</th>
                        <th className="py-3 pr-4">Kirish usuli</th>
                        <th className="py-3 pr-4">Rol &amp; Holat</th>
                        <th className="py-3 text-right">Boshqaruv</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {loading ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-10 text-center text-sm text-[var(--muted)]"
                          >
                            Ma’lumotlar yuklanmoqda...
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-10 text-center text-sm text-[var(--muted)]"
                          >
                            Mos keluvchi foydalanuvchi topilmadi.
                          </td>
                        </tr>
                      ) : (
                        users.map((u) => (
                          <tr
                            key={u.id}
                            className="hover:bg-[var(--bg)]/60 transition-colors"
                          >
                            <td className="py-3.5 pr-4">
                              <button
                                type="button"
                                onClick={() => setSelectedUserId(u.id)}
                                className="text-left group"
                              >
                                <div className="font-bold text-[var(--text)] group-hover:text-indigo-500 transition-colors">
                                  {u.display_name || "Ism kiritilmagan"}
                                </div>
                                <div className="text-[11px] text-[var(--muted)]">
                                  {new Date(u.created_at).toLocaleDateString(
                                    "uz-UZ",
                                  )}{" "}
                                  · {u.id.slice(0, 8)}
                                </div>
                              </button>
                            </td>

                            <td className="py-3.5 pr-4 text-xs space-y-1">
                              {u.phone ? (
                                <a
                                  href={`tel:${u.phone}`}
                                  className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-500 tabular-nums hover:underline"
                                >
                                  <LummeoIcon
                                    name="smartphone"
                                    className="size-3"
                                  />
                                  {u.phone}
                                </a>
                              ) : null}
                              {u.username ? (
                                <div>
                                  <a
                                    href={`https://t.me/${u.username.replace(/^@+/, "")}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-2 py-0.5 font-bold text-sky-500 hover:underline"
                                  >
                                    @{u.username.replace(/^@+/, "")}
                                  </a>
                                </div>
                              ) : null}
                              {u.email &&
                              !/^tg_\d+@telegram\./i.test(u.email) ? (
                                <div className="text-[var(--muted)]">
                                  {u.email}
                                </div>
                              ) : null}
                              {u.telegram_id ? (
                                <div className="text-[11px] text-[var(--muted)] tabular-nums">
                                  TG ID: {u.telegram_id}
                                </div>
                              ) : !u.phone && !u.username && !u.email ? (
                                <div className="text-[var(--muted)]">—</div>
                              ) : null}
                            </td>

                            <td className="py-3.5 pr-4 text-xs">
                              {u.onboarding.completed ? (
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-500">
                                      {u.onboarding.cefrLevel || "A0"}
                                    </span>
                                    <span className="font-semibold text-[var(--text)]">
                                      {GOAL_LABELS[u.onboarding.goal ?? ""] ??
                                        u.onboarding.goal ??
                                        "Umumiy"}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-[var(--muted)]">
                                    Kunlik:{" "}
                                    {u.onboarding.dailyGoalMinutes ?? 10} daq
                                    {u.onboarding.reminderTime
                                      ? ` · Eslatma: ${u.onboarding.reminderTime}`
                                      : ""}
                                  </div>
                                </div>
                              ) : (
                                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-500">
                                  Tugallanmagan
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 pr-4 text-xs tabular-nums">
                              <div className="flex items-center gap-3">
                                <span className="inline-flex items-center gap-1 font-extrabold">
                                  <LummeoIcon
                                    name="bolt"
                                    className="size-3.5 text-amber-500"
                                  />
                                  {u.xp.totalXp} XP
                                </span>
                                <span className="inline-flex items-center gap-1 font-bold text-orange-500">
                                  <LummeoIcon
                                    name="flame"
                                    className="size-3.5"
                                  />
                                  {u.streak.currentDays} kun
                                </span>
                              </div>
                              <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                                Daraja {u.xp.level} · Darslar:{" "}
                                {u.completedLessons}
                              </div>
                            </td>

                            <td className="py-3.5 pr-4">
                              <span className="rounded-lg bg-[var(--indigo-soft)] px-2.5 py-1 text-xs font-bold text-[var(--indigo)]">
                                {PROVIDER_LABELS[u.auth_provider] ??
                                  u.auth_provider}
                              </span>
                            </td>

                            <td className="py-3.5 pr-4">
                              <div className="flex flex-col gap-1.5 items-start">
                                <select
                                  aria-label={`${u.display_name ?? u.id} roli`}
                                  value={u.role}
                                  onChange={(e) =>
                                    void updateUser(u.id, {
                                      role: e.target.value,
                                    })
                                  }
                                  className="rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2 py-1 text-xs font-bold text-[var(--text)]"
                                >
                                  <option value="learner">learner</option>
                                  <option value="editor">editor</option>
                                  <option value="reviewer">reviewer</option>
                                  <option value="admin">admin</option>
                                  <option value="super_admin">
                                    super_admin
                                  </option>
                                </select>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    u.is_blocked
                                      ? "bg-rose-500/15 text-rose-500"
                                      : "bg-emerald-500/15 text-emerald-500"
                                  }`}
                                >
                                  {u.is_blocked ? "Bloklangan" : "Faol"}
                                </span>
                              </div>
                            </td>

                            <td className="py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => setSelectedUserId(u.id)}
                                >
                                  360°
                                </Button>
                                <Button
                                  size="sm"
                                  variant={
                                    u.is_blocked ? "success3d" : "danger3d"
                                  }
                                  onClick={() =>
                                    void updateUser(u.id, {
                                      is_blocked: !u.is_blocked,
                                    })
                                  }
                                >
                                  {u.is_blocked ? "Ochish" : "Bloklash"}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : tab === "onboarding" ? (
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Startup Activation Funnel */}
                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">
                      Startup Aktivatsiya Voronkasi
                    </h2>
                    <span className="text-xs font-bold text-[var(--muted)]">
                      Conversion %
                    </span>
                  </div>
                  <div className="space-y-3">
                    {[
                      {
                        label: "1. Ro‘yxatdan o‘tganlar",
                        count:
                          analytics?.funnel?.registered ??
                          kpis?.totalUsers ??
                          0,
                        bar: "bg-indigo-500",
                      },
                      {
                        label: "2. Onboardingni tugatgan",
                        count:
                          analytics?.funnel?.onboarded ??
                          kpis?.onboardedCount ??
                          0,
                        bar: "bg-violet-500",
                      },
                      {
                        label: "3. Ilk mashq / XP olgan",
                        count:
                          analytics?.funnel?.activated ??
                          kpis?.activatedUsers ??
                          0,
                        bar: "bg-emerald-500",
                      },
                      {
                        label: "4. Qaytgan o‘quvchilar (2+ kun)",
                        count:
                          analytics?.funnel?.retained ??
                          kpis?.retainedUsers ??
                          0,
                        bar: "bg-amber-500",
                      },
                    ].map((step) => {
                      const base = Math.max(
                        1,
                        analytics?.funnel?.registered ?? kpis?.totalUsers ?? 1,
                      );
                      const pct = Math.min(
                        100,
                        Math.round((step.count / base) * 100),
                      );
                      return (
                        <div key={step.label} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span>{step.label}</span>
                            <span className="tabular-nums text-[var(--muted)]">
                              {step.count} ta ({pct}%)
                            </span>
                          </div>
                          <div className="h-3 overflow-hidden rounded-full bg-[var(--bg)]">
                            <div
                              className={`h-full rounded-full ${step.bar}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Top 5 Champions */}
                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">
                      Eng faol Top-5 o‘quvchilar
                    </h2>
                    <span className="text-xs font-bold text-[var(--muted)]">
                      XP bo‘yicha
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {(analytics?.topLearners ?? []).length === 0 ? (
                      <p className="text-sm text-[var(--muted)]">
                        Hozircha XP to‘plagan o‘quvchi yo‘q.
                      </p>
                    ) : (
                      (analytics?.topLearners ?? []).map((top, idx) => (
                        <button
                          key={top.id}
                          type="button"
                          onClick={() => {
                            setTab("users");
                            setSelectedUserId(top.id);
                          }}
                          className="flex w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-left hover:border-indigo-500/40 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="grid size-7 place-items-center rounded-lg bg-indigo-500/15 text-xs font-extrabold text-indigo-500">
                              #{idx + 1}
                            </span>
                            <div>
                              <div className="text-xs font-bold">
                                {top.display_name || "Ism kiritilmagan"}
                              </div>
                              <div className="text-[11px] text-[var(--muted)]">
                                {top.username
                                  ? `@${top.username}`
                                  : top.phone || "—"}
                                {top.cefrLevel ? ` · ${top.cefrLevel}` : ""}
                              </div>
                            </div>
                          </div>
                          <div className="text-right text-xs tabular-nums">
                            <div className="font-extrabold text-amber-500">
                              {top.xp} XP
                            </div>
                            <div className="text-[11px] text-orange-500">
                              {top.streak} kun seriya
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </section>

                {/* 14-Day Growth & Active Users Chart */}
                <section className="lg:col-span-2 rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold">
                      14 kunlik faollik va o‘sish dinamikasi (Toshkent vaqti)
                    </h2>
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 text-indigo-500">
                        <span className="size-2.5 rounded-full bg-indigo-500" />
                        Kunlik faollar
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-emerald-500">
                        <span className="size-2.5 rounded-full bg-emerald-500" />
                        Yangi a’zolar
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-2 sm:grid-cols-14">
                    {(analytics?.dailySeries ?? []).map((item) => {
                      const activeH = Math.max(
                        8,
                        Math.round((item.activeUsers / maxDailyActive) * 68),
                      );
                      const signupH = Math.max(
                        6,
                        Math.round((item.signups / maxDailyActive) * 68),
                      );
                      return (
                        <div
                          key={item.date}
                          title={`${item.date}: Faol ${item.activeUsers}, Yangi +${item.signups}, ${item.xp} XP`}
                          className="flex flex-col items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-2"
                        >
                          <div className="flex h-20 items-end gap-1">
                            <div
                              className="w-2 rounded-t bg-indigo-500"
                              style={{ height: `${activeH}px` }}
                            />
                            <div
                              className="w-2 rounded-t bg-emerald-500"
                              style={{ height: `${signupH}px` }}
                            />
                          </div>
                          <div className="mt-1.5 text-[10px] font-bold text-[var(--muted)]">
                            {item.date.slice(5)}
                          </div>
                          <div className="text-[10px] font-extrabold tabular-nums">
                            {item.activeUsers}/+{item.signups}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* CEFR Level Breakdown */}
                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">
                      Onboarding: Boshlang‘ich daraja
                    </h2>
                    <span className="text-xs font-bold text-[var(--muted)]">
                      {kpis?.totalUsers ?? 0} ta
                    </span>
                  </div>
                  <div className="space-y-3">
                    {Object.entries(analytics?.levelCounts ?? {}).length ===
                    0 ? (
                      <p className="text-sm text-[var(--muted)]">
                        Hozircha ma’lumot yo‘q.
                      </p>
                    ) : (
                      Object.entries(analytics?.levelCounts ?? {})
                        .sort(([, a], [, b]) => b - a)
                        .map(([lvl, count]) => {
                          const pct =
                            kpis && kpis.totalUsers > 0
                              ? Math.round((count / kpis.totalUsers) * 100)
                              : 0;
                          return (
                            <div key={lvl} className="space-y-1">
                              <div className="flex justify-between text-xs font-bold">
                                <span>{lvl}</span>
                                <span className="tabular-nums text-[var(--muted)]">
                                  {count} ta ({pct}%)
                                </span>
                              </div>
                              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg)]">
                                <div
                                  className="h-full rounded-full bg-indigo-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </section>

                {/* Learning Goal Breakdown */}
                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">
                      Onboarding: Asosiy maqsad
                    </h2>
                    <span className="text-xs font-bold text-[var(--muted)]">
                      Tugallash: {onboardingRate}%
                    </span>
                  </div>
                  <div className="space-y-3">
                    {Object.entries(analytics?.goalCounts ?? {}).length ===
                    0 ? (
                      <p className="text-sm text-[var(--muted)]">
                        Hozircha ma’lumot yo‘q.
                      </p>
                    ) : (
                      Object.entries(analytics?.goalCounts ?? {})
                        .sort(([, a], [, b]) => b - a)
                        .map(([goal, count]) => {
                          const pct =
                            kpis && kpis.totalUsers > 0
                              ? Math.round((count / kpis.totalUsers) * 100)
                              : 0;
                          return (
                            <div key={goal} className="space-y-1">
                              <div className="flex justify-between text-xs font-bold">
                                <span>{GOAL_LABELS[goal] ?? goal}</span>
                                <span className="tabular-nums text-[var(--muted)]">
                                  {count} ta ({pct}%)
                                </span>
                              </div>
                              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg)]">
                                <div
                                  className="h-full rounded-full bg-emerald-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </section>

                {/* Product Feedback & Feature Requests */}
                <section className="lg:col-span-2 grid gap-6 md:grid-cols-2">
                  <div className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-3">
                    <h2 className="font-display text-base font-bold">
                      Ochiq so‘z shikoyatlari (
                      {feedback?.openReports.length ?? 0})
                    </h2>
                    {(feedback?.openReports ?? []).length === 0 ? (
                      <p className="text-xs text-[var(--muted)]">
                        Hozircha ochiq shikoyatlar yo‘q.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {(feedback?.openReports ?? []).map((rep) => (
                          <div
                            key={rep.id}
                            className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-xs"
                          >
                            <div className="font-bold">{rep.reason}</div>
                            {rep.comment ? (
                              <div className="mt-0.5 text-[var(--muted)]">
                                {rep.comment}
                              </div>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-3">
                    <h2 className="font-display text-base font-bold">
                      Yo‘l xaritasi takliflari (
                      {feedback?.featureRequests.length ?? 0})
                    </h2>
                    {(feedback?.featureRequests ?? []).length === 0 ? (
                      <p className="text-xs text-[var(--muted)]">
                        Hozircha foydalanuvchi takliflari yo‘q.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {(feedback?.featureRequests ?? []).map((fr) => (
                          <div
                            key={fr.id}
                            className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-xs"
                          >
                            <span className="font-semibold">{fr.title_uz}</span>
                            <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-bold text-indigo-500 tabular-nums">
                              ▲ {fr.votes_count}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <h2 className="text-lg font-bold text-[var(--text)]">
                    Telegram Mini App &amp; Bot Sozlamalari
                  </h2>
                  <p className="text-sm text-[var(--muted)]">
                    Telegram Bot Menu tugmasi va `/start` webhook’ini joriy
                    production URL’ga ulash.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <Button
                      variant="primary3d"
                      onClick={() => void setupTelegramBot()}
                    >
                      Menu Button &amp; Webhook’ni ulash
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => void triggerReengagement(false)}
                    >
                      Qaytarish xabarlarini yuborish
                    </Button>
                  </div>
                  {tmaStatus ? (
                    <p className="text-xs font-bold text-[var(--indigo)]">
                      {tmaStatus}
                    </p>
                  ) : null}
                  {reengageStatus ? (
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {reengageStatus}
                    </p>
                  ) : null}
                </section>

                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-[var(--text)]">
                      Bot Qaytarish Statistikasi
                    </h2>
                    <span className="text-xs font-bold text-[var(--muted)] tabular-nums">
                      Jami: {analytics?.notifications?.total ?? 0}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
                      <div className="text-lg font-extrabold text-emerald-600 tabular-nums">
                        {analytics?.notifications?.delivered ?? 0}
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--muted)]">
                        Yetkazildi
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
                      <div className="text-lg font-extrabold text-indigo-500 tabular-nums">
                        {analytics?.notifications?.clicked ?? 0} (
                        {analytics?.notifications?.ctrPct ?? 0}%)
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--muted)]">
                        Bosildi (CTR)
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
                      <div className="text-lg font-extrabold text-amber-500 tabular-nums">
                        {analytics?.notifications?.returned ?? 0} (
                        {analytics?.notifications?.returnPct ?? 0}%)
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--muted)]">
                        Qaytdi
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
                      <div className="text-lg font-extrabold text-rose-500 tabular-nums">
                        {analytics?.notifications?.blocked ?? 0} /{" "}
                        {analytics?.notifications?.failed ?? 0}
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--muted)]">
                        Blok (403) / Xato
                      </div>
                    </div>
                  </div>
                  <div className="max-h-56 divide-y divide-[var(--line)] overflow-y-auto">
                    {(analytics?.notifications?.recentLogs ?? []).length ===
                    0 ? (
                      <p className="text-xs text-[var(--muted)]">
                        Hozircha bot xabarlari logi bo‘sh.
                      </p>
                    ) : (
                      (analytics?.notifications?.recentLogs ?? []).map((n) => (
                        <div
                          key={n.id}
                          className="flex items-center justify-between gap-2 py-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-[var(--text)]">
                              {n.type}
                            </span>
                            <span className="ml-2 text-[11px] text-[var(--muted)]">
                              v{n.variant + 1} · {n.user_id.slice(0, 8)}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="rounded-md bg-[var(--bg)] px-2 py-0.5 text-[11px] font-bold">
                              {n.status}
                            </span>
                            <div className="text-[10px] text-[var(--muted)]">
                              {new Date(n.sent_at).toLocaleString("uz-UZ")}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <BotUsersPanel />

                <TelegramChannelPanel />

                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <h2 className="text-lg font-bold text-[var(--text)]">
                    So‘nggi Audit Loglar
                  </h2>
                  <div className="divide-y divide-[var(--line)]">
                    {logs.length === 0 ? (
                      <p className="text-sm text-[var(--muted)]">
                        Hozircha loglar yo‘q.
                      </p>
                    ) : (
                      logs.map((log) => (
                        <div key={log.id} className="py-2.5 text-xs">
                          <span className="font-bold text-[var(--text)]">
                            {log.operation}
                          </span>{" "}
                          <span className="text-[var(--muted)]">
                            {log.table_name} ({log.row_id?.slice(0, 8) ?? "—"})
                          </span>
                          <div className="text-[11px] text-[var(--muted)]">
                            {new Date(log.created_at).toLocaleString("uz-UZ")}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
