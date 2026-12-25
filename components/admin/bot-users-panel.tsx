"use client";

import { useEffect, useState } from "react";

interface BotUserRow {
  telegramId: number;
  username: string | null;
  firstName: string | null;
  source: string;
  lastCommand: string | null;
  startCount: number;
  firstSeenAt: string;
  lastSeenAt: string;
  linked: boolean;
  goal: string | null;
  cefrLevel: string | null;
  active7d: boolean;
  churned: boolean;
}

interface BotUsersResponse {
  kpis: {
    total: number;
    linked: number;
    unlinked: number;
    active7d: number;
    churned: number;
  };
  bySource: Record<string, number>;
  byLevel: Record<string, number>;
  byGoal: Record<string, number>;
  rows: BotUserRow[];
}

// Bot-reported goals (one-tap /start prompt) use their own small set, distinct
// from the site onboarding's free-form `profiles.goal`.
const BOT_GOAL_LABELS: Record<string, string> = {
  ausbildung: "Ausbildung / Kasb",
  viza: "Viza / Ko‘chish",
  imtihon: "Goethe / TestDaF imtihoni",
  boshqa: "Boshqa maqsad",
  Belgilanmagan: "Belgilanmagan",
};

export function BotUsersPanel() {
  const [data, setData] = useState<BotUsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/admin/bot-users", { cache: "no-store" });
        if (!res.ok) throw new Error();
        const json = (await res.json()) as BotUsersResponse;
        if (active) setData(json);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[var(--text)]">
          Bot foydalanuvchilari (/start)
        </h2>
        <span className="text-xs font-bold text-[var(--muted)] tabular-nums">
          Jami: {data?.kpis.total ?? 0}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Yuklanmoqda…</p>
      ) : error || !data ? (
        <p className="text-sm text-rose-500">Ma’lumotlarni yuklab bo‘lmadi.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <div className="text-lg font-extrabold text-emerald-600 tabular-nums">
                {data.kpis.linked}
              </div>
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                Saytga bog‘langan
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <div className="text-lg font-extrabold text-amber-500 tabular-nums">
                {data.kpis.unlinked}
              </div>
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                Faqat botda (lead)
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <div className="text-lg font-extrabold text-indigo-500 tabular-nums">
                {data.kpis.active7d}
              </div>
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                7 kunda faol
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <div className="text-lg font-extrabold text-rose-500 tabular-nums">
                {data.kpis.churned}
              </div>
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                14+ kun faolsiz
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
              Qayerdan kelgan (manba)
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(data.bySource)
                .sort((a, b) => b[1] - a[1])
                .map(([source, count]) => (
                  <span
                    key={source}
                    className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--text)]"
                  >
                    {source}: {count}
                  </span>
                ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
              Maqsad bo‘yicha (botda tanlangan yoki saytdagi)
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(data.byGoal)
                .sort((a, b) => b[1] - a[1])
                .map(([goal, count]) => (
                  <span
                    key={goal}
                    className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--text)]"
                  >
                    {BOT_GOAL_LABELS[goal] ?? goal}: {count}
                  </span>
                ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
              Daraja bo‘yicha (bog‘langanlar)
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(data.byLevel)
                .sort((a, b) => b[1] - a[1])
                .map(([level, count]) => (
                  <span
                    key={level}
                    className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--text)]"
                  >
                    {level}: {count}
                  </span>
                ))}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  <th className="py-1.5">Foydalanuvchi</th>
                  <th className="py-1.5">Manba</th>
                  <th className="py-1.5">Maqsad</th>
                  <th className="py-1.5">Holat</th>
                  <th className="py-1.5">Oxirgi faollik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {data.rows.slice(0, 50).map((row) => (
                  <tr key={row.telegramId}>
                    <td className="py-1.5 font-semibold text-[var(--text)]">
                      {row.username
                        ? `@${row.username}`
                        : row.firstName || row.telegramId}
                    </td>
                    <td className="py-1.5 text-[var(--muted)]">{row.source}</td>
                    <td className="py-1.5 text-[var(--muted)]">
                      {row.goal ? (BOT_GOAL_LABELS[row.goal] ?? row.goal) : "—"}
                    </td>
                    <td className="py-1.5">
                      {row.linked ? (
                        <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 font-bold text-emerald-600">
                          Bog‘langan
                        </span>
                      ) : (
                        <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 font-bold text-amber-600">
                          Lead
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 text-[var(--muted)]">
                      {new Date(row.lastSeenAt).toLocaleString("uz-UZ")}
                    </td>
                  </tr>
                ))}
                {data.rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-3 text-center text-[var(--muted)]"
                    >
                      Hozircha botga /start bosganlar yo‘q.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
