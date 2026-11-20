"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { AdminWord } from "@/lib/admin/schema";
import { contentIssues } from "@/lib/content/quality";
import { postTool, toolInput } from "./tools-common";
export function BulkReview({
  lesson,
  words,
  proposalIds,
  done,
}: {
  lesson: string;
  words: AdminWord[];
  proposalIds: string[];
  done: () => Promise<void>;
}) {
  const t = useTranslations("AdminTools"),
    [selected, setSelected] = useState<{ id: string; revision: number }[]>([]),
    [reason, setReason] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState<string | null>(null);
  const eligible =
    lesson === "all"
      ? []
      : words.filter(
          (w) =>
            w.lektion === Number(lesson) &&
            ["draft", "needs_review"].includes(w.status) &&
            !contentIssues(w, false).length &&
            !proposalIds.includes(w.id),
        );
  async function approve() {
    setBusy(true);
    setMessage(null);
    try {
      const result = await postTool("/api/admin/bulk", {
        lektion: Number(lesson),
        items: selected,
        reason,
        confirmed,
      });
      setMessage(result.status ?? "invalid");
      if (result.status === "saved") {
        setSelected([]);
        setConfirmed(false);
        await done();
      }
    } catch {
      setMessage("invalid");
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="surface mb-5 p-4">
      <summary className="min-h-11 cursor-pointer font-bold">
        {t("bulkTitle")}
      </summary>
      <p className="mt-3 text-sm text-slate-600">{t("bulkHint")}</p>
      {lesson === "all" ? (
        <p className="mt-3">{t("chooseLesson")}</p>
      ) : (
        <>
          <p className="my-3">{t("bulkReady", { count: eligible.length })}</p>
          <button
            className="quiet-link mb-3"
            disabled={busy || !eligible.length}
            onClick={() =>
              setSelected(
                eligible
                  .slice(0, 50)
                  .map((w) => ({ id: w.id, revision: w.review_version })),
              )
            }
          >
            {t("selectReady")}
          </button>
          <div className="grid max-h-64 gap-1 overflow-y-auto">
            {eligible.map((w) => (
              <label
                key={w.id}
                className="flex min-h-11 items-center gap-2 rounded-lg border border-border p-2"
              >
                <input
                  type="checkbox"
                  checked={selected.some((s) => s.id === w.id)}
                  disabled={
                    busy ||
                    (!selected.some((s) => s.id === w.id) &&
                      selected.length >= 50)
                  }
                  onChange={() =>
                    setSelected(
                      selected.some((s) => s.id === w.id)
                        ? selected.filter((s) => s.id !== w.id)
                        : [
                            ...selected,
                            { id: w.id, revision: w.review_version },
                          ],
                    )
                  }
                />
                <span className="break-words">
                  {w.article ? `${w.article} ` : ""}
                  {w.lemma}
                </span>
              </label>
            ))}
          </div>
          <label className="mt-3 block">
            {t("reason")}
            <textarea
              aria-label={t("bulkReason")}
              className={`${toolInput} min-h-20`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            {t("bulkConfirm")}
          </label>
          <button
            className="primary-link"
            disabled={
              busy || !selected.length || !confirmed || reason.trim().length < 3
            }
            onClick={() => void approve()}
          >
            {t("approveSelected", { count: selected.length })}
          </button>
        </>
      )}
      {message ? (
        <p role="status" className="mt-3">
          {t(
            `results.${["saved", "conflict"].includes(message) ? message : "invalid"}`,
          )}
        </p>
      ) : null}
    </details>
  );
}
