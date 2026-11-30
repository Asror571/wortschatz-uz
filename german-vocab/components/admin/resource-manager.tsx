"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";
import {
  resourceWorkspace,
  resourceAction,
  categoryData,
  ruleData,
  type categoryRow,
  type ruleRow,
} from "@/lib/admin/resources";
import {
  AdminFrame,
  LoadState,
  useAdminData,
  postTool,
  toolInput,
} from "./tools-common";
import { WordPicker } from "./word-picker";
type Workspace = z.infer<typeof resourceWorkspace>;
type Category = z.infer<typeof categoryRow>;
type Rule = z.infer<typeof ruleRow>;
export function ResourceManager() {
  const t = useTranslations("AdminTools"),
    remote = useAdminData("/api/admin/resources", resourceWorkspace),
    [kind, setKind] = useState<"category" | "rule">("category"),
    [selected, setSelected] = useState<string | null>(null);
  const workspace = remote.data,
    record = workspace
      ? (kind === "category" ? workspace.categories : workspace.rules).find(
          (r) => r.id === selected,
        )
      : null;
  return (
    <AdminFrame title={t("resourceTitle")} description={t("resourceIntro")}>
      <LoadState
        loading={remote.loading}
        error={remote.error}
        retry={remote.reload}
      />
      {workspace ? (
        <>
          {workspace.readonly ? (
            <p role="status" className="surface mb-5 p-4 text-sm">
              {t("readonly")}
            </p>
          ) : null}
          <div className="mb-5 flex flex-wrap gap-2">
            {(["category", "rule"] as const).map((value) => (
              <button
                className={kind === value ? "primary-link" : "quiet-link"}
                aria-pressed={kind === value}
                key={value}
                onClick={() => {
                  setKind(value);
                  setSelected(null);
                }}
              >
                {t(value)}
              </button>
            ))}
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(240px,.7fr)_minmax(0,1.3fr)]">
            <section
              className="surface min-w-0 p-4"
              aria-label={t("resourceList")}
            >
              <button
                className="primary-link mb-4 w-full"
                onClick={() => setSelected(null)}
                disabled={
                  workspace.readonly ||
                  workspace.role === "reviewer" ||
                  (kind === "category" && workspace.role !== "admin")
                }
              >
                {t("create")}
              </button>
              <div className="grid max-h-[65vh] gap-2 overflow-y-auto">
                {(kind === "category"
                  ? workspace.categories
                  : workspace.rules
                ).map((row) => (
                  <a
                    href="#resource-editor"
                    key={row.id}
                    onClick={() => setSelected(row.id)}
                    className="min-h-14 break-words rounded-xl border border-border p-3"
                    aria-current={selected === row.id ? "true" : undefined}
                  >
                    {"title_uz" in row
                      ? row.title_uz
                      : `${row.pattern} · ${row.article}`}
                    <span className="mt-1 block text-xs text-slate-600">
                      {"status" in row ? t(`status.${row.status}`) : row.slug}
                    </span>
                  </a>
                ))}
              </div>
            </section>
            <div id="resource-editor" className="min-w-0 scroll-mt-5">
              {kind === "category" ? (
                <CategoryEditor
                  key={
                    record
                      ? `${record.id}:${record.manage_version}`
                      : "new-category"
                  }
                  record={record as Category | undefined}
                  workspace={workspace}
                  done={async (id) => {
                    await remote.reload();
                    setSelected(id ?? null);
                  }}
                />
              ) : (
                <RuleEditor
                  key={
                    record
                      ? `${record.id}:${record.manage_version}`
                      : "new-rule"
                  }
                  record={record as Rule | undefined}
                  workspace={workspace}
                  done={async (id) => {
                    await remote.reload();
                    setSelected(id ?? null);
                  }}
                />
              )}
            </div>
          </div>
        </>
      ) : null}
    </AdminFrame>
  );
}
function useResourceMutation(
  kind: "category" | "rule",
  record: { id: string; manage_version: number } | undefined,
  done: (id?: string) => Promise<void>,
) {
  const [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState<string | null>(null),
    [deleteConfirmed, setDeleteConfirmed] = useState(false);
  async function act(action: string, data?: unknown) {
    setBusy(true);
    setMessage(null);
    try {
      const input = resourceAction.parse({
        kind,
        action,
        id: record?.id ?? null,
        revision: record?.manage_version ?? 0,
        reason,
        ...(data ? { data } : {}),
      });
      const result = await postTool("/api/admin/resources", input);
      setMessage(result.status ?? "invalid");
      if (result.status === "saved")
        await done(action === "delete" ? undefined : result.id);
    } catch {
      setMessage("invalid");
    } finally {
      setBusy(false);
    }
  }
  return {
    reason,
    setReason,
    busy,
    message,
    act,
    deleteConfirmed,
    setDeleteConfirmed,
  };
}
function Decision({
  model,
}: {
  model: ReturnType<typeof useResourceMutation>;
}) {
  const t = useTranslations("AdminTools");
  return (
    <>
      <label className="block text-sm font-semibold">
        {t("reason")}
        <textarea
          aria-label={t("reason")}
          className={`${toolInput} min-h-20`}
          value={model.reason}
          onChange={(e) => model.setReason(e.target.value)}
          maxLength={1000}
        />
      </label>
      {model.message ? (
        <p role="status" className="rounded-xl border border-border p-3">
          {t(
            `results.${["saved", "conflict", "in_use"].includes(model.message) ? model.message : "invalid"}`,
          )}
        </p>
      ) : null}
    </>
  );
}
function CategoryEditor({
  record,
  workspace,
  done,
}: {
  record?: Category | null;
  workspace: Workspace;
  done: (id?: string) => Promise<void>;
}) {
  const t = useTranslations("AdminTools"),
    m = useResourceMutation("category", record ?? undefined, done),
    [form, setForm] = useState<z.infer<typeof categoryData>>(() => ({
      slug: record?.slug ?? "",
      title_uz: record?.title_uz ?? "",
      type: record?.type ?? "topic",
      sort_order: record?.sort_order ?? 0,
      icon: record?.icon ?? null,
      word_ids: workspace.links
        .filter((l) => l.category_id === record?.id)
        .sort(
          (a, b) =>
            a.sort_order - b.sort_order || a.word_id.localeCompare(b.word_id),
        )
        .map((l) => l.word_id),
    }));
  const locked = workspace.readonly || workspace.role !== "admin",
    valid = categoryData.safeParse(form).success,
    disabled = locked || m.busy || m.reason.trim().length < 3;
  return (
    <section className="surface space-y-4 p-5">
      <h2 className="text-xl font-bold">
        {t(record ? "editCategory" : "newCategory")}
      </h2>
      <p className="text-sm text-slate-600">{t("categoryHint")}</p>
      <label className="block">
        {t("titleUz")}
        <input
          className={toolInput}
          value={form.title_uz}
          disabled={locked}
          onChange={(e) => setForm({ ...form, title_uz: e.target.value })}
        />
      </label>
      <label className="block">
        {t("slug")}
        <input
          className={toolInput}
          value={form.slug}
          disabled={locked}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          {t("type")}
          <select
            className={toolInput}
            value={form.type}
            disabled={locked}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as "lesson" | "topic" })
            }
          >
            <option value="topic">{t("topic")}</option>
            <option value="lesson">{t("lesson")}</option>
          </select>
        </label>
        <label>
          {t("order")}
          <input
            className={toolInput}
            type="number"
            min="0"
            max="10000"
            value={form.sort_order}
            disabled={locked}
            onChange={(e) =>
              setForm({ ...form, sort_order: Number(e.target.value) })
            }
          />
        </label>
      </div>
      <label className="block">
        {t("icon")}
        <input
          className={toolInput}
          value={form.icon ?? ""}
          disabled={locked}
          onChange={(e) => setForm({ ...form, icon: e.target.value || null })}
        />
      </label>
      <WordPicker
        title={t("membership")}
        words={workspace.words}
        selected={form.word_ids}
        onChange={(ids) => setForm({ ...form, word_ids: ids })}
        disabled={locked}
      />
      <Decision model={m} />
      <button
        className="primary-link"
        disabled={disabled || !valid}
        onClick={() => void m.act("save", form)}
      >
        {t("saveCategory")}
      </button>
      {record && workspace.role === "admin" ? (
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm">{t("deleteHint")}</p>
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={m.deleteConfirmed}
              onChange={(e) => m.setDeleteConfirmed(e.target.checked)}
            />
            {t("confirmDelete")}
          </label>
          <button
            className="quiet-link"
            disabled={disabled || !m.deleteConfirmed}
            onClick={() => void m.act("delete")}
          >
            {t("delete")}
          </button>
        </div>
      ) : null}
    </section>
  );
}
function RuleEditor({
  record,
  workspace,
  done,
}: {
  record?: Rule | null;
  workspace: Workspace;
  done: (id?: string) => Promise<void>;
}) {
  const t = useTranslations("AdminTools"),
    m = useResourceMutation("rule", record ?? undefined, done);
  const nouns = workspace.words.filter(
    (w) => w.pos === "noun" && w.status === "published",
  );
  const [form, setForm] = useState<z.infer<typeof ruleData>>(() => ({
    kind: record?.kind ?? "suffix",
    pattern: record?.pattern ?? "",
    article: record?.article ?? "der",
    explanation_uz: record?.explanation_uz ?? "",
    internal_pilot_only: record?.internal_pilot_only ?? true,
    word_ids: workspace.rule_links
      .filter((l) => l.rule_id === record?.id)
      .map((l) => l.word_id),
    example_ids: (record?.examples ?? [])
      .map(
        (label) =>
          nouns.find(
            (w) =>
              w.lemma === label &&
              w.article === record?.article &&
              workspace.rule_links.some(
                (l) => l.rule_id === record?.id && l.word_id === w.id,
              ),
          )?.id,
      )
      .filter((id): id is string => !!id),
    exception_ids: (record?.exceptions ?? [])
      .map(
        (label) =>
          nouns.find(
            (w) =>
              w.lemma === label &&
              w.article !== record?.article &&
              workspace.rule_links.some(
                (l) => l.rule_id === record?.id && l.word_id === w.id,
              ),
          )?.id,
      )
      .filter((id): id is string => !!id),
  }));
  const [remapConfirmed, setRemapConfirmed] = useState(false);
  const unmapped = record
    ? record.examples.filter(
        (label) =>
          !nouns.some(
            (w) =>
              w.lemma === label &&
              w.article === record.article &&
              workspace.rule_links.some(
                (l) => l.rule_id === record.id && l.word_id === w.id,
              ),
          ),
      ).length +
      record.exceptions.filter(
        (label) =>
          !nouns.some(
            (w) =>
              w.lemma === label &&
              w.article !== record.article &&
              workspace.rule_links.some(
                (l) => l.rule_id === record.id && l.word_id === w.id,
              ),
          ),
      ).length
    : 0;

  const locked =
      workspace.readonly || (!record && workspace.role === "reviewer"),
    disabled = locked || m.busy || m.reason.trim().length < 3;
  const invalid =
    [...form.example_ids, ...form.exception_ids].some(
      (id) => !form.word_ids.includes(id),
    ) ||
    form.word_ids.some((id) => !nouns.some((w) => w.id === id)) ||
    form.example_ids.some(
      (id) => !nouns.some((w) => w.id === id && w.article === form.article),
    ) ||
    form.exception_ids.some(
      (id) => !nouns.some((w) => w.id === id && w.article !== form.article),
    );
  return (
    <section className="surface space-y-4 p-5">
      <h2 className="text-xl font-bold">
        {t(record ? "editRule" : "newRule")}
      </h2>
      <p className="text-sm text-slate-600">{t("ruleHint")}</p>
      {record ? (
        <div className="rounded-xl border border-border p-3">
          <p>
            {t("originalExamples")}: {record.examples.join(" · ") || "—"}
          </p>
          <p>
            {t("originalExceptions")}: {record.exceptions.join(" · ") || "—"}
          </p>
          <p className="mt-2">{t(`status.${record.status}`)}</p>
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          {t("kind")}
          <select
            className={toolInput}
            value={form.kind}
            disabled={locked}
            onChange={(e) =>
              setForm({
                ...form,
                kind: e.target.value as "suffix" | "semantic",
              })
            }
          >
            <option value="suffix">{t("suffix")}</option>
            <option value="semantic">{t("semantic")}</option>
          </select>
        </label>
        <label>
          {t("article")}
          <select
            className={toolInput}
            value={form.article}
            disabled={locked}
            onChange={(e) =>
              setForm({
                ...form,
                article: e.target.value as "der" | "die" | "das",
              })
            }
          >
            {["der", "die", "das"].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        {t("pattern")}
        <input
          className={toolInput}
          value={form.pattern}
          disabled={locked}
          onChange={(e) => setForm({ ...form, pattern: e.target.value })}
        />
      </label>
      <label className="block">
        {t("explanation")}
        <textarea
          aria-label={t("explanation")}
          className={`${toolInput} min-h-24`}
          value={form.explanation_uz}
          disabled={locked}
          onChange={(e) => setForm({ ...form, explanation_uz: e.target.value })}
        />
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={form.internal_pilot_only}
          disabled={locked}
          onChange={(e) =>
            setForm({ ...form, internal_pilot_only: e.target.checked })
          }
        />
        {t("internalOnly")}
      </label>
      <WordPicker
        title={t("ruleMembership")}
        words={nouns}
        selected={form.word_ids}
        onChange={(ids) => setForm({ ...form, word_ids: ids })}
        disabled={locked}
      />
      <WordPicker
        title={t("examples")}
        words={nouns}
        selected={form.example_ids}
        onChange={(ids) =>
          setForm({
            ...form,
            example_ids: ids,
            word_ids: [...new Set([...form.word_ids, ...ids])],
          })
        }
        allowed={(w) => w.article === form.article}
        max={50}
        disabled={locked}
      />
      <WordPicker
        title={t("exceptions")}
        words={nouns}
        selected={form.exception_ids}
        onChange={(ids) =>
          setForm({
            ...form,
            exception_ids: ids,
            word_ids: [...new Set([...form.word_ids, ...ids])],
          })
        }
        allowed={(w) => w.article !== form.article}
        max={50}
        disabled={locked}
      />
      {unmapped ? (
        <label className="flex min-h-11 gap-2 text-sm">
          <input
            type="checkbox"
            checked={remapConfirmed}
            onChange={(e) => setRemapConfirmed(e.target.checked)}
            disabled={locked}
          />
          {t("remap", { count: unmapped })}
        </label>
      ) : null}
      {invalid ? (
        <p role="status" className="text-sm text-red-800">
          {t("ruleSelectionHint")}
        </p>
      ) : null}
      <Decision model={m} />
      <div className="flex flex-wrap gap-2">
        <button
          className="primary-link"
          disabled={
            disabled ||
            invalid ||
            !ruleData.safeParse(form).success ||
            (unmapped > 0 && !remapConfirmed)
          }
          onClick={() => void m.act("save", form)}
        >
          {t("saveRule")}
        </button>
        {record &&
        ["reviewer", "admin"].includes(workspace.role ?? "") &&
        ["draft", "needs_review"].includes(record.status) ? (
          <button
            className="quiet-link"
            disabled={disabled}
            onClick={() => void m.act("approve")}
          >
            {t("approveRule")}
          </button>
        ) : null}
        {record &&
        workspace.role === "admin" &&
        record.status === "approved" ? (
          <button
            className="quiet-link"
            disabled={disabled}
            onClick={() => void m.act("publish")}
          >
            {t("publishRule")}
          </button>
        ) : null}
        {record && !workspace.readonly ? (
          <button
            className="quiet-link"
            disabled={disabled}
            onClick={() => void m.act("return")}
          >
            {t("returnRule")}
          </button>
        ) : null}
      </div>
      {record && workspace.role === "admin" ? (
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm">{t("ruleDeleteHint")}</p>
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={m.deleteConfirmed}
              onChange={(e) => m.setDeleteConfirmed(e.target.checked)}
            />
            {t("confirmDelete")}
          </label>
          <button
            className="quiet-link"
            disabled={disabled || !m.deleteConfirmed}
            onClick={() => void m.act("delete")}
          >
            {t("delete")}
          </button>
        </div>
      ) : null}
    </section>
  );
}
