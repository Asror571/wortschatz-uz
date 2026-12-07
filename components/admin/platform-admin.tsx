"use client";

import { useCallback, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/design/brand";
import { LummeoIcon } from "@/components/lummeo";
import { Button } from "@/components/ui/button";
import { useThemeMode } from "@/lib/preferences/use-theme-mode";
import { ContentWorkbench } from "./workbench";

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
  phoneUsers: number;
  telegramUsers: number;
  googleUsers: number;
  emailUsers: number;
  onboardedCount: number;
  pendingOnboardingCount: number;
  blockedUsers: number;
  publishedWords: number;
  totalXpSum: number;
  avgStreak: number;
  completedLessonsTotal: number;
}

interface AdminAnalytics {
  levelCounts: Record<string, number>;
  goalCounts: Record<string, number>;
  providerCounts: Record<string, number>;
  dailySignups: Array<{ date: string; count: number }>;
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

function escapeCsvCell(value: unknown): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function PlatformAdmin() {
  const router = useRouter();
  const { theme, toggleTheme } = useThemeMode();

  const [tab, setTab] = useState<
    "users" | "onboarding" | "logs" | "content"
  >("users");
  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [provider, setProvider] = useState("all");
  const [onboardingFilter, setOnboardingFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [tmaStatus, setTmaStatus] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const fetchAdminData = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (provider !== "all") params.set("provider", provider);
    if (onboardingFilter !== "all") params.set("onboarding", onboardingFilter);
    if (roleFilter !== "all") params.set("role", roleFilter);

    const res = await fetch(`/api/admin/users?${params.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as {
      kpis: AdminKpis;
      analytics: AdminAnalytics;
      users: AdminUserRow[];
      auditLogs: AuditLogRow[];
    };
  }, [q, provider, onboardingFilter, roleFilter]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const json = await fetchAdminData();
      setKpis(json.kpis);
      setAnalytics(json.analytics);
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
    patch: { role?: string; is_blocked?: boolean },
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

  const exportCsv = () => {
    const header = [
      "ID",
      "Ism",
      "Telefon",
      "Email",
      "Username",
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
      u.email ?? "",
      u.username ? `@${u.username}` : "",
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
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const onboardingRate =
    kpis && kpis.totalUsers > 0
      ? Math.round((kpis.onboardedCount / kpis.totalUsers) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Dedicated Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--card)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <BrandMark />
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-primary)]">
              <LummeoIcon name="shield" className="size-3.5" />
              Admin Panel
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
              LUMMEO PLATFORM ADMINISTRATION
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Platforma Boshqaruvi va Statistika
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["users", "Ro‘yxatdan o‘tganlar"],
                ["onboarding", "Onboarding & Statistika"],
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
            {/* Top 6 KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                {
                  label: "Jami o‘quvchilar",
                  value: kpis?.totalUsers ?? "—",
                  sub: kpis ? `Bugun faol: ${kpis.activeToday}` : "Yuklanmoqda",
                  icon: "user" as const,
                  accent: "text-indigo-500 bg-indigo-500/10",
                },
                {
                  label: "Telefon raqamlar",
                  value: kpis?.phoneUsers ?? "—",
                  sub: kpis
                    ? `TG: ${kpis.telegramUsers} · Google: ${kpis.googleUsers}`
                    : "SMS OTP",
                  icon: "smartphone" as const,
                  accent: "text-emerald-500 bg-emerald-500/10",
                },
                {
                  label: "Onboarding",
                  value: kpis ? `${kpis.onboardedCount}` : "—",
                  sub: kpis
                    ? `${onboardingRate}% tugallangan`
                    : "So‘rovnoma",
                  icon: "target" as const,
                  accent: "text-violet-500 bg-violet-500/10",
                },
                {
                  label: "Jami to‘plangan XP",
                  value: kpis ? kpis.totalXpSum.toLocaleString() : "—",
                  sub: kpis
                    ? `Darslar: ${kpis.completedLessonsTotal}`
                    : "Faollik",
                  icon: "bolt" as const,
                  accent: "text-amber-500 bg-amber-500/10",
                },
                {
                  label: "O‘rtacha seriya",
                  value: kpis ? `${kpis.avgStreak} kun` : "—",
                  sub: "Kunlik ritm",
                  icon: "flame" as const,
                  accent: "text-orange-500 bg-orange-500/10",
                },
                {
                  label: "Nashr etilgan so‘zlar",
                  value: kpis?.publishedWords ?? "—",
                  sub: kpis
                    ? `Bloklangan: ${kpis.blockedUsers}`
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
                      className={`grid size-7 place-items-center rounded-lg ${kpi.accent}`}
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
              <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 space-y-5">
                {/* Search, Filter & CSV Export */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[240px]">
                    <LummeoIcon
                      name="search"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--muted)]"
                    />
                    <input
                      type="search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Ism, +998 telefon raqam, email, username..."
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
                    <option value="google">Google</option>
                    <option value="telegram">Telegram</option>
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
                  <button
                    type="button"
                    onClick={exportCsv}
                    disabled={users.length === 0}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-xs font-bold text-[var(--text)] hover:border-indigo-500/40 disabled:opacity-50"
                  >
                    <LummeoIcon name="download" className="size-3.5" />
                    CSV yuklash ({users.length})
                  </button>
                </div>

                {/* Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--line)] text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                        <th className="py-3 pr-4">Foydalanuvchi</th>
                        <th className="py-3 pr-4">Telefon / Username / Aloqa</th>
                        <th className="py-3 pr-4">Onboarding maqsadi &amp; daraja</th>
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
                            className="hover:bg-[var(--bg)]/50 transition-colors"
                          >
                            <td className="py-3.5 pr-4">
                              <div className="font-bold text-[var(--text)]">
                                {u.display_name || "Ism kiritilmagan"}
                              </div>
                              <div className="text-[11px] text-[var(--muted)]">
                                {new Date(u.created_at).toLocaleDateString(
                                  "uz-UZ",
                                )}{" "}
                                · {u.id.slice(0, 8)}
                              </div>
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
                {/* CEFR Level Breakdown */}
                <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">
                      Onboarding: Boshlang‘ich daraja taqsimoti
                    </h2>
                    <span className="text-xs font-bold text-[var(--muted)]">
                      {kpis?.totalUsers ?? 0} ta o‘quvchi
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
                      Onboarding: O‘quvchilarning asosiy maqsadi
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

                {/* Daily Signups */}
                <section className="lg:col-span-2 rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">
                      So‘nggi kunlardagi ro‘yxatdan o‘tishlar (Toshkent vaqti)
                    </h2>
                    <span className="text-xs text-[var(--muted)]">
                      Oxirgi 14 kun
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
                    {(analytics?.dailySignups ?? []).length === 0 ? (
                      <p className="col-span-full text-sm text-[var(--muted)]">
                        Hozircha ro‘yxatdan o‘tish tarixi yo‘q.
                      </p>
                    ) : (
                      (analytics?.dailySignups ?? []).map((item) => (
                        <div
                          key={item.date}
                          className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 text-center"
                        >
                          <div className="text-[11px] font-medium text-[var(--muted)]">
                            {item.date.slice(5)}
                          </div>
                          <div className="mt-1 text-lg font-extrabold tabular-nums">
                            +{item.count}
                          </div>
                        </div>
                      ))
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
                  <Button
                    variant="primary3d"
                    onClick={() => void setupTelegramBot()}
                  >
                    Menu Button &amp; Webhook’ni ulash
                  </Button>
                  {tmaStatus ? (
                    <p className="text-xs font-bold text-[var(--indigo)]">
                      {tmaStatus}
                    </p>
                  ) : null}
                </section>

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
