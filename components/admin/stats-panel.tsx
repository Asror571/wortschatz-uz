"use client";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { statsSchema } from "@/lib/admin/resources";
import { AdminFrame, LoadState, useAdminData } from "./tools-common";
export function AdminStats() {
  const t = useTranslations("AdminTools"),
    remote = useAdminData("/api/admin/stats", statsSchema);
  return (
    <AdminFrame title={t("statsTitle")} description={t("statsIntro")}>
      <LoadState
        loading={remote.loading}
        error={remote.error}
        retry={remote.reload}
      />
      {remote.data ? (
        <>
          <section
            className="grid grid-cols-2 gap-3 lg:grid-cols-4"
            aria-label={t("stats")}
          >
            {(
              ["registered", "active_7d", "open_reports", "pilot"] as const
            ).map((key) => (
              <div key={key} className="surface p-5">
                <p className="text-3xl font-extrabold">{remote.data?.[key]}</p>
                <p className="mt-2 text-sm text-slate-600">
                  {t(`metrics.${key}`)}
                </p>
              </div>
            ))}
          </section>
          <section className="surface mt-5 p-5">
            <h2 className="text-xl font-bold">{t("mostReported")}</h2>
            <div className="mt-4 grid gap-2">
              {remote.data.most_reported.map((row) => (
                <Link
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border p-3"
                  href={`/admin?word=${row.word_id}`}
                  key={row.word_id}
                >
                  <span className="min-w-0 break-words">{row.lemma}</span>
                  <strong>{row.count}</strong>
                </Link>
              ))}
              {!remote.data.most_reported.length ? (
                <p>{t("noReports")}</p>
              ) : null}
            </div>
          </section>
        </>
      ) : null}
    </AdminFrame>
  );
}
