"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Button } from "@/components/ui/button";
import { ContentWorkbench } from "./workbench";

interface AdminUserRow {
  id: string;
  display_name: string | null;
  email: string | null;
  username: string | null;
  telegram_id: number | null;
  auth_provider: string;
  role: string;
  avatar_url: string | null;
  is_blocked: boolean;
  created_at: string;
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
  telegramUsers: number;
  googleUsers: number;
  blockedUsers: number;
  publishedWords: number;
}

export function PlatformAdmin() {
  const [tab, setTab] = useState<"users" | "logs" | "content">("users");
  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [provider, setProvider] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [tmaStatus, setTmaStatus] = useState<string | null>(null);

  const fetchAdminData = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (provider !== "all") params.set("provider", provider);
    if (roleFilter !== "all") params.set("role", roleFilter);

    const res = await fetch(`/api/admin/users?${params.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as {
      kpis: AdminKpis;
      users: AdminUserRow[];
      auditLogs: AuditLogRow[];
    };
  }, [q, provider, roleFilter]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const json = await fetchAdminData();
      setKpis(json.kpis);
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

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header & Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--indigo)]">
              PLATFORM ADMINISTRATION
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-[var(--text)]">
              Admin Boshqaruv Paneli
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["users", "Foydalanuvchilar"],
                ["logs", "Audit Log & TMA"],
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
            <Link
              href="/admin/stats"
              className="inline-flex min-h-10 items-center rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)]"
            >
              Statistika →
            </Link>
          </div>
        </div>

        {tab === "content" ? (
          <ContentWorkbench />
        ) : (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  label: "Jami foydalanuvchilar",
                  value: kpis?.totalUsers ?? "—",
                },
                { label: "Bugun faol", value: kpis?.activeToday ?? "—" },
                {
                  label: "Telegram / Google",
                  value: kpis
                    ? `${kpis.telegramUsers} / ${kpis.googleUsers}`
                    : "—",
                },
                {
                  label: "Nashr qilingan so‘zlar",
                  value: kpis?.publishedWords ?? "—",
                },
              ].map((kpi) => (
                <div key={kpi.label} className="surface p-5">
                  <p className="text-xs font-semibold text-[var(--muted)]">
                    {kpi.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text)]">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-2xl border border-[#F43F5E] bg-[var(--card)] p-4 text-sm font-medium text-[#F43F5E]"
              >
                {error}
              </div>
            ) : null}

            {tab === "users" ? (
              <section className="surface p-6 space-y-5">
                {/* Search & Filters */}
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Ism, email, username yoki Telegram ID..."
                    className="min-h-11 flex-1 min-w-[220px] rounded-xl border border-[var(--line)] bg-[var(--soft)] px-4 text-sm text-[var(--text)]"
                  />
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="all">Barcha provayderlar</option>
                    <option value="telegram">Telegram</option>
                    <option value="google">Google</option>
                    <option value="email">Email</option>
                  </select>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="all">Barcha rollar</option>
                    <option value="learner">User (learner)</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                {/* Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--line)] text-xs font-bold uppercase text-[var(--muted)]">
                        <th className="py-3 pr-4">Foydalanuvchi</th>
                        <th className="py-3 pr-4">Email / Username</th>
                        <th className="py-3 pr-4">Provayder</th>
                        <th className="py-3 pr-4">Rol</th>
                        <th className="py-3 pr-4">Holat</th>
                        <th className="py-3 text-right">Amal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {loading ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-8 text-center text-sm text-[var(--muted)]"
                          >
                            Yuklanmoqda...
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-8 text-center text-sm text-[var(--muted)]"
                          >
                            Foydalanuvchi topilmadi.
                          </td>
                        </tr>
                      ) : (
                        users.map((u) => (
                          <tr key={u.id}>
                            <td className="py-3 pr-4 font-bold text-[var(--text)]">
                              {u.display_name || "Nomsiz"}
                              <div className="text-[11px] font-normal text-[var(--muted)]">
                                {u.id.slice(0, 8)}…
                              </div>
                            </td>
                            <td className="py-3 pr-4 text-xs text-[var(--muted)]">
                              {u.username ? `@${u.username}` : u.email || "—"}
                              {u.telegram_id ? (
                                <div>TG: {u.telegram_id}</div>
                              ) : null}
                            </td>
                            <td className="py-3 pr-4">
                              <span className="rounded-lg bg-[var(--indigo-soft)] px-2.5 py-1 text-xs font-bold text-[var(--indigo)]">
                                {u.auth_provider}
                              </span>
                            </td>
                            <td className="py-3 pr-4">
                              <select
                                aria-label={`${u.display_name ?? u.id} roli`}
                                value={u.role}
                                onChange={(e) =>
                                  void updateUser(u.id, { role: e.target.value })
                                }
                                className="rounded-lg border border-[var(--line)] bg-[var(--soft)] px-2.5 py-1 text-xs font-bold text-[var(--text)]"
                              >
                                <option value="learner">learner</option>
                                <option value="editor">editor</option>
                                <option value="reviewer">reviewer</option>
                                <option value="admin">admin</option>
                                <option value="super_admin">super_admin</option>
                              </select>
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                  u.is_blocked
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-green-100 text-green-800"
                                }`}
                              >
                                {u.is_blocked ? "Bloklangan" : "Faol"}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <Button
                                size="sm"
                                variant={u.is_blocked ? "success3d" : "danger3d"}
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
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="surface p-6 space-y-4">
                  <h2 className="text-lg font-bold text-[var(--text)]">
                    Telegram Mini App &amp; Bot Sozlamalari
                  </h2>
                  <p className="text-sm text-[var(--muted)]">
                    Telegram Bot Menu tugmasi va `/start` webhook’ini joriy production URL’ga ulash.
                  </p>
                  <Button variant="primary3d" onClick={() => void setupTelegramBot()}>
                    Menu Button &amp; Webhook’ni ulash
                  </Button>
                  {tmaStatus ? (
                    <p className="text-xs font-bold text-[var(--indigo)]">
                      {tmaStatus}
                    </p>
                  ) : null}
                </section>

                <section className="surface p-6 space-y-4">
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
                            {new Date(log.created_at).toLocaleString()}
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
      </div>
    </Shell>
  );
}
