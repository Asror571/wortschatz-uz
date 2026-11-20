"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { tashkentDay } from "@/lib/srs";
import { csvFields } from "@/lib/admin/csv";
import { intakeMeta, previewSchema } from "@/lib/admin/resources";
import {
  AdminFrame,
  LoadState,
  useAdminData,
  postTool,
  toolInput,
} from "./tools-common";
const meta = z.object({
  readonly: z.boolean(),
  role: z.enum(["editor", "reviewer", "admin"]).nullable(),
});
const history = z.array(intakeMeta);
export function ImportManager() {
  const t = useTranslations("AdminTools"),
    identity = useAdminData("/api/admin/resources?meta=1", meta),
    batches = useAdminData(
      "/api/admin/import",
      history,
      !!identity.data && !identity.data.readonly,
    );
  const [csv, setCSV] = useState(""),
    [filename, setFilename] = useState(""),
    [preview, setPreview] = useState<z.infer<typeof previewSchema> | null>(
      null,
    ),
    [confirmed, setConfirmed] = useState(false),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null),
    fileRead = useRef(0);
  const canStage =
    identity.data &&
    !identity.data.readonly &&
    ["editor", "admin"].includes(identity.data.role ?? "");
  async function inspect() {
    setBusy(true);
    setMessage(null);
    setConfirmed(false);
    try {
      const response = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "preview", filename, csv }),
      });
      if (!response.ok) {
        const value = z
          .object({ error: z.string() })
          .parse(await response.json());
        setMessage(value.error);
        setPreview(null);
        return;
      }
      setPreview(previewSchema.parse(await response.json()));
    } catch {
      setMessage("invalid");
    } finally {
      setBusy(false);
    }
  }
  async function stage() {
    if (!preview) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await postTool("/api/admin/import", {
        action: "stage",
        filename,
        csv,
        expected_sha256: preview.sha256,
        reason,
        confirmed,
      });
      setMessage(result.status ?? "invalid");
      if (result.status === "saved" || result.status === "duplicate") {
        setConfirmed(false);
        await batches.reload();
      }
    } catch {
      setMessage("invalid");
    } finally {
      setBusy(false);
    }
  }
  async function showBatch(id: string) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/import?id=${id}`, {
        cache: "no-store",
      });
      if (!response.ok) throw Error();
      const data = z
        .object({
          filename: z.string(),
          sha256: z.string(),
          preview: previewSchema.omit({ sha256: true }),
        })
        .parse(await response.json());
      setPreview({ ...data.preview, sha256: data.sha256 });
      setCSV("");
      setFilename(data.filename);
      fileRead.current++;
      if (fileInput.current) fileInput.current.value = "";
      setConfirmed(false);
    } catch {
      setMessage("invalid");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AdminFrame title={t("intakeTitle")} description={t("intakeIntro")}>
      <LoadState
        loading={identity.loading}
        error={identity.error}
        retry={identity.reload}
      />
      {identity.data?.readonly ? (
        <p className="surface mb-5 p-4 text-sm">{t("previewOnly")}</p>
      ) : null}
      <section className="surface space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">{t("chooseCSV")}</h2>
          <a
            className="quiet-link"
            download="words_import_template.csv"
            href={`data:text/csv;charset=utf-8,${encodeURIComponent(csvFields.join(",") + "\n")}`}
          >
            {t("template")}
          </a>
        </div>
        <label className="block text-sm">
          {t("file")}
          <input
            className={`${toolInput} py-3`}
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={async (e) => {
              const file = e.target.files?.[0],
                serial = ++fileRead.current;
              setPreview(null);
              setConfirmed(false);
              setMessage(null);
              setCSV("");
              if (!file) return;
              setFilename(file.name);
              if (file.size > 1048576) {
                setMessage("fileTooLarge");
                return;
              }
              setBusy(true);
              try {
                const value = new TextDecoder("utf-8", { fatal: true }).decode(
                  await file.arrayBuffer(),
                );
                if (serial === fileRead.current) setCSV(value);
              } catch {
                if (serial === fileRead.current) setMessage("invalid");
              } finally {
                if (serial === fileRead.current) setBusy(false);
              }
            }}
          />
        </label>
        <p className="text-sm text-slate-600">{t("fileLimit")}</p>
        <button
          className="primary-link"
          disabled={!csv || busy}
          onClick={() => void inspect()}
        >
          {t("inspectCSV")}
        </button>
      </section>
      {message ? (
        <p role="status" className="surface my-5 p-4">
          {t(
            `importMessages.${["saved", "duplicate", "invalidHeader", "malformedCSV", "columnCount", "fileTooLarge", "tooManyRows", "emptyFile", "missingHeader", "previewMismatch"].includes(message) ? message : "invalid"}`,
          )}
        </p>
      ) : null}
      {preview ? (
        <section
          className="surface mt-5 space-y-4 p-5"
          aria-label={t("previewCSV")}
        >
          <h2 className="text-xl font-bold">{t("previewCSV")}</h2>
          <p className="break-words font-semibold">{filename}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[var(--surface-blue)] p-4">
              <strong className="text-2xl">{preview.total}</strong>
              <p>{t("rows")}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-blue)] p-4">
              <strong className="text-2xl">{preview.flagged}</strong>
              <p>{t("flaggedRows")}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-blue)] p-4">
              <strong>{t("status.needs_review")}</strong>
              <p>{t("internalOnly")}</p>
            </div>
          </div>
          <p className="break-all text-xs text-slate-600">
            SHA-256: {preview.sha256}
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {Object.entries(preview.issues).map(([key, count]) => (
              <li
                className="rounded-lg border border-border p-3 text-sm"
                key={key}
              >
                {t(`csvIssues.${key}`)} · {count}
              </li>
            ))}
          </ul>
          <div
            className="max-w-full overflow-x-auto rounded-xl border border-border"
            tabIndex={0}
            role="region"
            aria-label={t("previewRows")}
          >
            <table className="w-full min-w-[620px] text-left text-sm">
              <caption className="p-3 text-left text-slate-600">
                {t("previewLimit")}
              </caption>
              <thead>
                <tr>
                  {["line", "sourceId", "german", "uzbek", "qc"].map((key) => (
                    <th
                      className="border-b border-border p-3"
                      key={key}
                      scope="col"
                    >
                      {t(key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr key={row.line}>
                    <td className="p-3 align-top">{row.line}</td>
                    <td className="max-w-40 break-words p-3 align-top">
                      {row.values.source_id}
                    </td>
                    <td className="max-w-64 break-words p-3 align-top">
                      {row.values.lemma}
                    </td>
                    <td className="max-w-64 break-words p-3 align-top">
                      {row.values.translation_uz}
                    </td>
                    <td className="max-w-64 break-words p-3 align-top">
                      {row.issues
                        .map((key) => t(`csvIssues.${key}`))
                        .join(" · ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {canStage && csv ? (
            <>
              <p className="text-sm text-slate-600">{t("stageHint")}</p>
              <label className="block">
                {t("reason")}
                <textarea
                  aria-label={t("reason")}
                  className={`${toolInput} min-h-20`}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  maxLength={1000}
                />
              </label>
              <label className="flex min-h-11 items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                {t("stageConfirm")}
              </label>
              <button
                className="primary-link"
                disabled={busy || !confirmed || reason.trim().length < 3}
                onClick={() => void stage()}
              >
                {t("stageCSV")}
              </button>
            </>
          ) : null}
        </section>
      ) : null}
      <section className="surface mt-5 space-y-3 p-5">
        <h2 className="text-xl font-bold">{t("intakeHistory")}</h2>
        <p className="text-sm text-slate-600">{t("intakeHistoryHint")}</p>
        {identity.data?.readonly ? (
          <p>{t("staffHistory")}</p>
        ) : (
          <>
            <LoadState
              loading={batches.loading}
              error={batches.error}
              retry={batches.reload}
            />
            {batches.data?.map((batch) => (
              <button
                key={batch.id}
                className="flex min-h-14 w-full flex-wrap justify-between gap-2 rounded-xl border border-border p-3 text-left"
                onClick={() => void showBatch(batch.id)}
                disabled={busy}
              >
                <span className="min-w-0 break-words font-semibold">
                  {batch.filename}
                </span>
                <span className="text-sm text-slate-600">
                  {batch.row_count} · {t("status.needs_review")} ·{" "}
                  {tashkentDay(new Date(batch.created_at))}
                </span>
              </button>
            ))}
            {batches.data?.length === 0 ? <p>{t("noBatches")}</p> : null}
          </>
        )}
      </section>
    </AdminFrame>
  );
}
