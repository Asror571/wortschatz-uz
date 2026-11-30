"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import Image from "next/image";
import { AdminNav } from "./tools-common";
import { BulkReview } from "./bulk-review";
import {
  actionSchema,
  editSchema,
  workspaceSchema,
  type AdminWord,
} from "@/lib/admin/schema";
import { contentIssues, type Issue } from "@/lib/content/quality";
import { z } from "zod";
type Workspace = z.infer<typeof workspaceSchema>;
const fieldKeys = Object.keys(
  editSchema.shape,
) as (keyof typeof editSchema.shape)[];
const input =
  "min-h-11 w-full rounded-xl border border-border bg-white px-3 py-2 text-base text-foreground";
export function ContentWorkbench() {
  const t = useTranslations("Admin");
  const requestSerial = useRef(0);
  const [workspace, setWorkspace] = useState<Workspace | null>(null),
    [failed, setFailed] = useState(false),
    [loading, setLoading] = useState(true),
    [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("needs_review"),
    [lesson, setLesson] = useState("all"),
    [flagged, setFlagged] = useState(false),
    [scope, setScope] = useState("lemma");
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [logging, setLogging] = useState(false),
    [authError, setAuthError] = useState(false);
  const [tab, setTab] = useState<"words" | "reports" | "audit">("words");
  const reload = useCallback(async () => {
    const serial = ++requestSerial.current;
    setLoading(true);
    try {
      const response = await fetch("/api/admin/content", { cache: "no-store" });
      if (!response.ok) throw Error("load");
      const next = workspaceSchema.parse(await response.json());
      if (serial !== requestSerial.current) return;
      setWorkspace(next);
      const requested = new URL(window.location.href).searchParams.get("word");
      if (requested && next.words.some((w) => w.id === requested))
        setSelected((value) => value ?? requested);
      setFailed(false);
    } catch {
      if (serial === requestSerial.current) setFailed(true);
    } finally {
      if (serial === requestSerial.current) setLoading(false);
    }
  }, []);
  const invalidate = useCallback(() => {
    requestSerial.current += 1;
  }, []);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void reload();
    });
    return () => {
      active = false;
      invalidate();
    };
  }, [reload, invalidate]);
  const words = useMemo(
    () =>
      (workspace?.words ?? []).filter(
        (w) =>
          (status === "all" || w.status === status) &&
          (lesson === "all" || String(w.lektion) === lesson) &&
          (!flagged || w.qc_flags.length > 0) &&
          (scope === "lemma" ? w.lemma : w.translation_uz)
            .toLocaleLowerCase("de")
            .includes(query.toLocaleLowerCase("de")),
      ),
    [workspace, status, lesson, flagged, query, scope],
  );
  const current = workspace?.words.find((w) => w.id === selected);
  const counts = useMemo(() => {
    const all = workspace?.words ?? [];
    return {
      total: all.length,
      review: all.filter((w) => w.status === "needs_review").length,
      flags: all.filter((w) => w.qc_flags.length > 0).length,
      release: all.filter(
        (w) => contentIssues(w, true).length === 0 && w.status === "approved",
      ).length,
    };
  }, [workspace]);
  async function login() {
    setLogging(true);
    setAuthError(false);
    try {
      const response = await fetch("/auth/email", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: "login", email: email.trim(), password }),
      });
      if (!response.ok) throw new Error("auth");
      setPassword("");
      await reload();
    } catch {
      setAuthError(true);
    } finally {
      setLogging(false);
    }
  }
  return (
    <main className="app-sky min-h-screen px-4 py-6 text-foreground">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1 className="mt-2 text-3xl font-extrabold">{t("title")}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              {t("intro")}
            </p>
          </div>
          <Link href="/" className="quiet-link min-h-11">
            {t("back")}
          </Link>
        </header>
        <AdminNav />
        {workspace?.readonly || !workspace ? (
          <details className="surface mb-5 p-5">
            <summary className="min-h-11 cursor-pointer font-bold">
              {t("staffLogin")}
            </summary>
            <form
              className="mt-4 grid gap-3 sm:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault();
                void login();
              }}
            >
              <label>
                {t("email")}
                <input
                  type="email"
                  autoComplete="username"
                  className={input}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
              <label>
                {t("password")}
                <input
                  type="password"
                  autoComplete="current-password"
                  className={input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>
              <button className="primary-link self-end" disabled={logging}>
                {t(logging ? "loading" : "signIn")}
              </button>
            </form>
            {authError ? <p role="alert">{t("authError")}</p> : null}
            <p className="mt-3 text-sm text-slate-600">{t("roleHint")}</p>
          </details>
        ) : (
          <p className="surface mb-5 flex flex-wrap items-center gap-3 p-4">
            {t("role")}: {workspace.role ? t(`roles.${workspace.role}`) : "—"}
            <button
              className="quiet-link"
              onClick={() => {
                invalidate();
                setWorkspace(null);
                void fetch("/auth/logout", { method: "POST" }).then((response) => { if (!response.ok) throw new Error("logout"); return reload(); }).catch(() => setAuthError(true));
              }}
            >
              {t("signOut")}
            </button>
          </p>
        )}
        {workspace?.readonly ? (
          <p
            role="status"
            className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
          >
            {t("readonly")}
          </p>
        ) : null}
        {failed ? (
          <section role="alert" className="surface p-5">
            <p>{t("loadError")}</p>
            <button onClick={() => void reload()} className="primary-link mt-3">
              {t("retry")}
            </button>
          </section>
        ) : null}
        {loading && !workspace ? <p role="status">{t("loading")}</p> : null}
        {workspace ? (
          <>
            <section
              aria-label={t("overview")}
              className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
            >
              {(["total", "review", "flags", "release"] as const).map((key) => (
                <div className="surface p-5" key={key}>
                  <p className="text-3xl font-extrabold">{counts[key]}</p>
                  <p className="mt-1 text-sm text-slate-600">{t(key)}</p>
                </div>
              ))}
            </section>
            <nav
              aria-label={t("sections")}
              className="mb-5 flex flex-wrap gap-2"
            >
              {(["words", "reports", "audit"] as const).map((value) => (
                <button
                  key={value}
                  className={tab === value ? "primary-link" : "quiet-link"}
                  aria-pressed={tab === value}
                  onClick={() => setTab(value)}
                >
                  {t(value)}
                </button>
              ))}
            </nav>
            {tab === "words" ? (
              <>
                <section
                  className="surface mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5"
                  aria-label={t("filters")}
                >
                  <label className="sm:col-span-2">
                    {t("search")}
                    <input
                      type="search"
                      className={input}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  <label>
                    {t("searchBy")}
                    <select
                      className={input}
                      value={scope}
                      onChange={(e) => setScope(e.target.value)}
                    >
                      <option value="lemma">{t("german")}</option>
                      <option value="translation_uz">{t("uzbek")}</option>
                    </select>
                  </label>
                  <label>
                    {t("status")}
                    <select
                      className={input}
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="all">{t("all")}</option>
                      {["draft", "needs_review", "approved", "published"].map(
                        (s) => (
                          <option key={s} value={s}>
                            {t(`statuses.${s}`)}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                  <label>
                    {t("lesson")}
                    <select
                      className={input}
                      value={lesson}
                      onChange={(e) => setLesson(e.target.value)}
                    >
                      <option value="all">{t("all")}</option>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i} value={i + 1}>
                          Lektion {i + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={flagged}
                      onChange={(e) => setFlagged(e.target.checked)}
                    />
                    {t("onlyFlags")}
                  </label>
                  <p className="self-center text-sm text-slate-600">
                    {t("results", { count: words.length })}
                  </p>
                </section>
                {["reviewer", "admin"].includes(workspace.role ?? "") ? (
                  <BulkReview
                    key={lesson}
                    lesson={lesson}
                    words={workspace.words}
                    proposalIds={workspace.proposals.map((p) => p.word_id)}
                    done={reload}
                  />
                ) : null}
                <div className="grid items-start gap-5 lg:grid-cols-[minmax(260px,0.7fr)_minmax(0,1.3fr)]">
                  <section
                    className="surface min-w-0 p-3"
                    aria-label={t("queue")}
                  >
                    <p className="mb-3 px-2 text-sm text-slate-600">
                      {t("pageLimit", { count: Math.min(words.length, 100) })}
                    </p>
                    <div className="grid max-h-[65vh] gap-2 overflow-y-auto">
                      {words.slice(0, 100).map((w) => (
                        <a
                          key={w.id}
                          data-testid={`review-word-${w.id}`}
                          href="#review-detail"
                          onClick={() => setSelected(w.id)}
                          aria-current={selected === w.id ? "true" : undefined}
                          className={`min-h-16 rounded-xl border p-3 ${selected === w.id ? "border-primary bg-blue-50" : "border-border"}`}
                        >
                          <strong className="block break-words">
                            {w.article ? `${w.article} ` : ""}
                            {w.lemma}
                          </strong>
                          <span className="mt-1 block break-words text-sm text-slate-600">
                            {w.translation_uz || t("empty")}
                          </span>
                          <span className="mt-2 block text-xs text-slate-600">
                            {t(`statuses.${w.status}`)} · {w.qc_flags.length}{" "}
                            {t("flagsShort")}
                          </span>
                        </a>
                      ))}
                    </div>
                    {!words.length ? (
                      <p className="p-4">{t("emptyQueue")}</p>
                    ) : null}
                  </section>
                  <div id="review-detail" className="min-w-0 scroll-mt-5">
                    {current ? (
                      <WordReview
                        key={`${current.id}:${current.review_version}`}
                        word={current}
                        workspace={workspace}
                        reload={reload}
                      />
                    ) : (
                      <section className="surface p-7">
                        <h2 className="text-xl font-bold">
                          {t("selectTitle")}
                        </h2>
                        <p className="mt-3 text-slate-600">{t("selectHint")}</p>
                      </section>
                    )}
                  </div>
                </div>
              </>
            ) : null}
            {tab === "reports" ? (
              <section className="surface grid gap-3 p-5">
                <h2 className="text-xl font-bold">{t("reports")}</h2>
                <p className="text-sm text-slate-600">{t("recentReports")}</p>
                {workspace.readonly ? (
                  <p>{t("privateOnly")}</p>
                ) : workspace.reports.length ? (
                  workspace.reports.map((r) => (
                    <article
                      key={r.id}
                      className="rounded-xl border border-border p-4"
                    >
                      <p className="break-words font-bold">
                        {workspace.words.find((w) => w.id === r.word_id)
                          ?.lemma ?? r.word_id}
                      </p>
                      <p className="break-words text-sm">
                        {t(`reportReasons.${r.reason}`)} ·{" "}
                        {t(`reportStates.${r.status}`)}
                      </p>
                      <p className="mt-2 break-words">{r.comment}</p>
                      <button
                        className="quiet-link mt-3"
                        onClick={() => {
                          setSelected(r.word_id);
                          setTab("words");
                        }}
                      >
                        {t("openWord")}
                      </button>
                    </article>
                  ))
                ) : (
                  <p>{t("emptyReports")}</p>
                )}
              </section>
            ) : null}
            {tab === "audit" ? (
              <section className="surface grid gap-3 p-5">
                <h2 className="text-xl font-bold">{t("audit")}</h2>
                <p className="text-sm text-slate-600">{t("recentAudit")}</p>
                {workspace.readonly || workspace.role === "editor" ? (
                  <p>{t("privateOnly")}</p>
                ) : workspace.audit.length ? (
                  workspace.audit.map((a) => (
                    <details
                      key={a.id}
                      className="rounded-xl border border-border p-4"
                    >
                      <summary className="min-h-11 cursor-pointer break-words">
                        {a.table_name} · {a.operation} · {a.created_at}
                      </summary>
                      <p className="break-all text-sm">
                        {t("actor")}: {a.actor_id ?? "—"} · {a.row_id}
                      </p>
                      <p className="mt-2 break-words text-sm">
                        {t("reason")}: {a.reason ?? "—"}
                      </p>
                      <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-all text-xs">
                        {JSON.stringify(
                          { before: a.old_data, after: a.new_data },
                          null,
                          2,
                        )}
                      </pre>
                    </details>
                  ))
                ) : (
                  <p>{t("emptyAudit")}</p>
                )}
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </main>
  );
}
function WordReview({
  word,
  workspace,
  reload,
}: {
  word: AdminWord;
  workspace: Workspace;
  reload: () => Promise<void>;
}) {
  const t = useTranslations("Admin");
  const [audioUrl, setAudioUrl] = useState<string | null>(null),
    [audioFailed, setAudioFailed] = useState(false);
  async function loadAudio() {
    setAudioFailed(false);
    try {
      const r = await fetch(`/api/admin/audio?word=${word.id}`);
      if (!r.ok) throw Error();
      const parsed = z.object({ url: z.url() }).parse(await r.json());
      setAudioUrl(parsed.url);
    } catch {
      setAudioFailed(true);
    }
  }
  const [edit, setEdit] = useState(() =>
      editSchema.parse(
        Object.fromEntries(fieldKeys.map((key) => [key, word[key]])),
      ),
    ),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState<"saved" | "conflict" | "saveError" | null>(
      null,
    );
  const proposal = workspace.proposals.find((p) => p.word_id === word.id);
  const [draft, setDraft] = useState({
    translation_uz_proposal: proposal?.translation_uz_proposal ?? null,
    example_de_proposal: proposal?.example_de_proposal ?? null,
    example_uz_proposal: proposal?.example_uz_proposal ?? null,
    pron_tip_uz_proposal: proposal?.pron_tip_uz_proposal ?? null,
  });
  const issues = contentIssues(word, true),
    reviewIssues = contentIssues(word, false),
    canReview = workspace.role === "reviewer" || workspace.role === "admin";
  async function act(action: string, data?: unknown) {
    if (busy || workspace.readonly) return;
    setBusy(true);
    setMessage(null);
    try {
      const body = actionSchema.parse({
        action,
        id: word.id,
        revision: word.review_version,
        reason,
        ...(data ? { data } : {}),
      });
      const response = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === 409) {
        setMessage("conflict");
        return;
      }
      if (!response.ok) throw Error("save");
      setMessage("saved");
      await reload();
    } catch {
      setMessage("saveError");
    } finally {
      setBusy(false);
    }
  }
  const disabled = workspace.readonly || busy || reason.trim().length < 3;
  return (
    <section className="surface space-y-5 p-5 sm:p-6">
      <header>
        <p className="eyebrow">{t(`statuses.${word.status}`)}</p>
        <h2 className="mt-2 break-words text-2xl font-extrabold">
          {word.article ? `${word.article} ` : ""}
          {word.lemma}
        </h2>
        <p className="mt-2 break-words text-slate-600">{word.translation_uz}</p>
      </header>
      <section className="rounded-xl border border-border bg-[var(--surface-blue)] p-4">
        <h3 className="font-bold">{t("sourceEvidence")}</h3>
        <p className="mt-2 break-words text-sm">
          {word.source} · {t("page")}: {word.source_page ?? "—"} · {t("row")}:{" "}
          {word.source_row ?? "—"}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <p className="whitespace-pre-wrap break-words">
            {word.raw_de ?? word.lemma}
          </p>
          <p className="whitespace-pre-wrap break-words">
            {word.raw_uz ?? word.translation_uz}
          </p>
        </div>
        {word.source_url ? (
          <a
            className="quiet-link mt-3 break-all"
            href={word.source_url}
            target="_blank"
            rel="noreferrer"
          >
            {t("sourceLink")}
          </a>
        ) : null}
        <p className="mt-2 text-xs text-slate-600">{t("immutableSource")}</p>
      </section>
      <section aria-label={t("gate")}>
        <h3 className="font-bold">{t("gate")}</h3>
        <p className="mt-2 text-sm text-slate-600">{t("gateHint")}</p>
        <ul className="mt-3 space-y-2">
          {issues.map((issue: Issue) => (
            <li
              key={issue}
              className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
            >
              {t(`issues.${issue}`)}
            </li>
          ))}
        </ul>
        {!issues.length ? (
          <p className="mt-3 text-sm">{t("structuralOnly")}</p>
        ) : null}
      </section>
      <section className="rounded-xl border border-border p-4">
        <h3 className="font-bold">{t("learnerPreview")}</h3>
        <p className="mt-2 break-words text-xl font-bold">
          {word.article ? `${word.article} ` : ""}
          {word.lemma}
        </p>
        <p className="mt-1 break-words">{word.translation_uz}</p>
        {word.image_url ? (
          <Image
            src={word.image_url}
            width={240}
            height={240}
            alt={word.lemma}
            className="mt-3 h-auto max-w-full rounded-xl"
          />
        ) : word.visual_note_uz ? (
          <p className="mt-3 rounded-xl bg-blue-50 p-4 text-foreground">
            {word.visual_note_uz}
          </p>
        ) : null}
        <p className="mt-1 break-words text-sm">{word.plural ?? "—"}</p>
        {word.example_de ? (
          <p className="mt-3 break-words">{word.example_de}</p>
        ) : null}
        {word.example_uz ? (
          <p className="break-words text-slate-600">{word.example_uz}</p>
        ) : null}
        {word.audio_word_url && !workspace.readonly ? (
          <button className="quiet-link mt-3" onClick={() => void loadAudio()}>
            {t("audioPreview")}
          </button>
        ) : null}
        {audioUrl ? (
          <audio
            className="mt-3 w-full"
            controls
            preload="none"
            src={audioUrl}
            aria-label={t("audioPreview")}
          />
        ) : null}
        {audioFailed ? <p role="status">{t("audioError")}</p> : null}
        <p className="mt-3 text-xs text-slate-600">{t("previewHint")}</p>
      </section>
      <label className="block font-semibold">
        {t("reason")}
        <textarea
          className={`${input} mt-2 min-h-20`}
          aria-label={t("reason")}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={1000}
          disabled={workspace.readonly}
        />
      </label>
      <details className="rounded-xl border border-border p-4">
        <summary className="min-h-11 cursor-pointer font-bold">
          {t("edit")}
        </summary>
        <form
          className="mt-4 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            void act("edit", edit);
          }}
        >
          {fieldKeys.map((key) => {
            const value = edit[key];
            const readOnly =
              workspace.readonly ||
              (["license_status", "source_license"].includes(key) &&
                workspace.role !== "admin");
            return (
              <label
                key={key}
                className="min-h-11 min-w-0 text-sm font-semibold"
              >
                {t(`fields.${key}`)}
                {typeof value === "boolean" ? (
                  <input
                    className="ml-3 size-5 align-middle"
                    type="checkbox"
                    checked={value}
                    disabled={readOnly}
                    onChange={(e) =>
                      setEdit({ ...edit, [key]: e.target.checked })
                    }
                  />
                ) : key === "article" ||
                  key === "pos" ||
                  key === "license_status" ? (
                  <select
                    className={`${input} mt-1`}
                    value={value ?? ""}
                    disabled={readOnly}
                    onChange={(e) =>
                      setEdit({ ...edit, [key]: e.target.value || null })
                    }
                  >
                    {key === "article" ? <option value="">—</option> : null}
                    {(key === "article"
                      ? ["der", "die", "das"]
                      : key === "pos"
                        ? ["noun", "verb", "adj", "adv", "phrase", "other"]
                        : ["internal_only", "cleared", "own"]
                    ).map((v) => (
                      <option key={v} value={v}>
                        {key === "pos"
                          ? t(`parts.${v}`)
                          : key === "license_status"
                            ? t(`licenses.${v}`)
                            : v}
                      </option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    className={`${input} mt-1 min-h-20`}
                    disabled={readOnly}
                    value={
                      Array.isArray(value) ? value.join(", ") : (value ?? "")
                    }
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        [key]:
                          key === "qc_flags"
                            ? e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean)
                            : key === "lektion"
                              ? e.target.value
                                ? Number(e.target.value)
                                : null
                              : e.target.value === "" &&
                                  ![
                                    "lemma",
                                    "translation_uz",
                                    "level",
                                  ].includes(key)
                                ? null
                                : e.target.value,
                      })
                    }
                  />
                )}
              </label>
            );
          })}
          <button className="primary-link sm:col-span-2" disabled={disabled}>
            {t("saveDraft")}
          </button>
        </form>
      </details>
      <details
        className="rounded-xl border border-border p-4"
        open={!!proposal}
      >
        <summary className="min-h-11 cursor-pointer font-bold">
          {t("proposal")}
        </summary>
        <p className="mt-2 text-sm text-slate-600">{t("proposalHint")}</p>
        <div className="mt-4 grid gap-4">
          {(
            [
              "translation_uz",
              "example_de",
              "example_uz",
              "pron_tip_uz",
            ] as const
          ).map((key) => (
            <div key={key} className="grid min-w-0 gap-2 sm:grid-cols-2">
              <div className="min-w-0 rounded-lg bg-[var(--surface-blue)] p-3">
                <p className="text-xs font-bold">
                  {t("current")} · {t(`fields.${key}`)}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words">
                  {word[key] ?? "—"}
                </p>
              </div>
              <label className="min-w-0 text-sm">
                {t("proposed")}
                <textarea
                  className={`${input} mt-1 min-h-24`}
                  aria-label={`${t("proposed")} · ${t(`fields.${key}`)}`}
                  value={draft[`${key}_proposal`] ?? ""}
                  disabled={workspace.readonly}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      [`${key}_proposal`]: e.target.value || null,
                    })
                  }
                />
              </label>
            </div>
          ))}
        </div>
        <button
          className="quiet-link mt-4"
          disabled={disabled}
          onClick={() => void act("proposal", draft)}
        >
          {t("saveProposal")}
        </button>
        {proposal && canReview ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              className="primary-link"
              disabled={disabled}
              onClick={() => void act("apply")}
            >
              {t("applyProposal")}
            </button>
            <button
              className="quiet-link"
              disabled={disabled}
              onClick={() => void act("reject")}
            >
              {t("rejectProposal")}
            </button>
          </div>
        ) : null}
      </details>
      <div className="flex flex-wrap gap-2">
        {canReview && ["draft", "needs_review"].includes(word.status) ? (
          <button
            className="primary-link"
            disabled={disabled || reviewIssues.length > 0 || !!proposal}
            onClick={() => void act("approve")}
          >
            {t("approve")}
          </button>
        ) : null}
        {workspace.role === "admin" && word.status === "approved" ? (
          <button
            className="primary-link"
            disabled={
              disabled ||
              (word.license_status !== "internal_only" && issues.length > 0)
            }
            onClick={() => void act("publish")}
          >
            {t("publish")}
          </button>
        ) : null}
        {!workspace.readonly ? (
          <button
            className="quiet-link"
            disabled={disabled}
            onClick={() => void act("return")}
          >
            {t("return")}
          </button>
        ) : null}
      </div>
      {workspace.reports
        .filter((r) => r.word_id === word.id && r.status === "open")
        .map((r) => (
          <section className="rounded-xl border border-border p-4" key={r.id}>
            <p className="break-words">
              {t(`reportReasons.${r.reason}`)}: {r.comment}
            </p>
            <button
              className="quiet-link mt-3"
              disabled={disabled}
              onClick={() =>
                void act("report", { report_id: r.id, status: "fixed" })
              }
            >
              {t("resolveReport")}
            </button>
            <button
              className="quiet-link mt-3"
              disabled={disabled}
              onClick={() =>
                void act("report", { report_id: r.id, status: "rejected" })
              }
            >
              {t("rejectReport")}
            </button>
          </section>
        ))}
      {message ? (
        <p role="status" className="rounded-xl border border-border p-4">
          {t(message)}
        </p>
      ) : null}
    </section>
  );
}
