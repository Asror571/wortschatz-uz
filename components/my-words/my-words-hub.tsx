"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import {
  buildDailyReviewQueue,
  buildReviewCalendar,
  getStageSummary,
  type SrsCardState,
} from "@/packages/srs";
import {
  loadSavedSearchWords,
  toggleSavedSearchWord,
  type SavedSearchWord,
} from "@/lib/search/saved-words-store";
import {
  addWordsToGroup,
  applySrsReviewLocal,
  createWordGroup,
  deleteWordGroup,
  ensureSrsCardsForSavedWords,
  GROUP_COLORS,
  loadWordGroups,
  parsePastedWordList,
  removeWordsFromGroup,
  renameWordGroup,
  type WordGroupItem,
} from "@/lib/my-words/groups-store";
import {
  ArticleChip,
  Badge,
  Chip,
  EmptyState,
  Input,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Modal,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { FlashcardMode } from "./flashcard-mode";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

type FilterKind = "all" | "der" | "die" | "das" | "difficult";
type SortKind = "recent" | "alpha" | "box";

export function MyWordsHub() {
  const router = useRouter();
  const [savedWords, setSavedWords] = useState<SavedSearchWord[]>([]);
  const [srsMap, setSrsMap] = useState<Record<string, SrsCardState>>({});
  const [groups, setGroups] = useState<WordGroupItem[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [flashcardWords, setFlashcardWords] = useState<SavedSearchWord[] | null>(
    null,
  );

  // Filters, sort, multi-select
  const [filter, setFilter] = useState<FilterKind>("all");
  const [sortBy, setSortBy] = useState<SortKind>("recent");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<WordGroupItem | null>(null);
  const [groupTitle, setGroupTitle] = useState("");
  const [groupColor, setGroupColor] = useState<string>(GROUP_COLORS[0]);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const hydrate = () => {
      const words = loadSavedSearchWords();
      setSavedWords(words);
      setSrsMap(ensureSrsCardsForSavedWords(words));
      setGroups(loadWordGroups());
    };
    queueMicrotask(hydrate);
    window.addEventListener("lummeo:saved-words-updated", hydrate);
    return () =>
      window.removeEventListener("lummeo:saved-words-updated", hydrate);
  }, []);

  const srsCards = useMemo(() => Object.values(srsMap), [srsMap]);
  const stageSummary = useMemo(() => getStageSummary(srsCards), [srsCards]);
  const dailyQueue = useMemo(
    () => buildDailyReviewQueue(srsCards, new Date(), 15),
    [srsCards],
  );
  const calendar = useMemo(
    () => buildReviewCalendar(srsCards, new Date(), 7),
    [srsCards],
  );

  const activeGroup = groups.find((g) => g.id === activeGroupId) ?? null;

  const visibleWords = useMemo(() => {
    let list = activeGroup
      ? savedWords.filter((w) => activeGroup.wordIds.includes(w.id))
      : savedWords;

    if (filter === "der" || filter === "die" || filter === "das") {
      list = list.filter(
        (w) =>
          w.article === filter &&
          !w.isPlural &&
          !w.pos?.startsWith("Ko‘plik"),
      );
    } else if (filter === "difficult") {
      list = list.filter((w) => (srsMap[w.id]?.lapses ?? 0) >= 2);
    }

    const sorted = [...list];
    if (sortBy === "alpha") {
      sorted.sort((a, b) => a.lemma.localeCompare(b.lemma));
    } else if (sortBy === "box") {
      sorted.sort((a, b) => a.box - b.box);
    } else {
      sorted.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    }
    return sorted;
  }, [savedWords, activeGroup, filter, sortBy, srsMap]);

  const difficultWords = useMemo(
    () => savedWords.filter((w) => (srsMap[w.id]?.lapses ?? 0) >= 2),
    [savedWords, srsMap],
  );

  const importPreview = useMemo(
    () => parsePastedWordList(importText, savedWords),
    [importText, savedWords],
  );

  function startDailyReview() {
    const queueIds = new Set(dailyQueue.queue.map((c) => c.wordId));
    const deck = savedWords.filter((w) => queueIds.has(w.id));
    if (deck.length > 0) {
      setFlashcardWords(deck);
    } else if (savedWords.length > 0) {
      setFlashcardWords(savedWords.slice(0, 10));
    } else {
      setToastMsg("Avval Qidirish bo‘limidan kamida 1 ta so‘z saqlang.");
    }
  }

  function handleSaveGroupModal() {
    if (!groupTitle.trim()) return;
    if (editingGroup) {
      setGroups(renameWordGroup(editingGroup.id, groupTitle, groupColor));
      setToastMsg("Guruh yangilandi ✓");
    } else {
      setGroups(createWordGroup(groupTitle, groupColor));
      setToastMsg("Yangi guruh yaratildi ✓");
    }
    setGroupTitle("");
    setEditingGroup(null);
    setGroupModalOpen(false);
  }

  function handleConfirmImport() {
    if (importPreview.length === 0) return;
    const addedIds: string[] = [];
    for (const item of importPreview) {
      const id = `imp-${item.lemma.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, "-")}`;
      addedIds.push(id);
      const exists = savedWords.some(
        (w) => w.lemma.toLowerCase() === item.lemma.toLowerCase(),
      );
      if (!exists) {
        toggleSavedSearchWord({
          id,
          lemma: item.lemma,
          article: item.article ?? null,
          pos: item.article ? "Ot (Nomen)" : "Ibora",
          cefr: "A1",
          translationUz: item.translationUz,
        });
      }
    }
    const nextSaved = loadSavedSearchWords();
    setSavedWords(nextSaved);
    setSrsMap(ensureSrsCardsForSavedWords(nextSaved));
    if (activeGroup) {
      setGroups(addWordsToGroup(activeGroup.id, addedIds));
    }
    setImportText("");
    setImportModalOpen(false);
    setToastMsg(`${importPreview.length} ta so‘z import qilindi ✓`);
  }

  async function requestWebReminderPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setToastMsg("Brauzeringizda bildirishnomalar qo‘llab-quvvatlanmaydi.");
      return;
    }
    const perm = await Notification.requestPermission();
    setToastMsg(
      perm === "granted"
        ? "Eslatmalar yoqildi! Takrorlash vaqtida xabar beramiz."
        : "Bildirishnoma ruxsati rad etildi.",
    );
  }

  if (flashcardWords) {
    return (
      <Shell>
        <FlashcardMode
          words={flashcardWords}
          onReview={(wordId, known) => {
            const nextMap = applySrsReviewLocal(wordId, known);
            setSrsMap(nextMap);
            setSavedWords(loadSavedSearchWords());
          }}
          onClose={() => setFlashcardWords(null)}
        />
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
              So‘zlarim
            </h1>
            <p className="text-sm text-[var(--lm-ink-secondary)]">
              Saqlangan so‘zlaringizni guruhlang va kartochkalar bilan takrorlang
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LummeoButton
              size="sm"
              variant="secondary"
              onClick={() => setImportModalOpen(true)}
            >
              <LummeoIcon name="upload" className="size-4" />
              Ro‘yxatdan import
            </LummeoButton>
            <LummeoButton
              size="sm"
              variant="primary"
              onClick={startDailyReview}
            >
              <LummeoIcon name="bolt" className="size-4" />
              Mashq qilish ({dailyQueue.dueCount || savedWords.length})
            </LummeoButton>
          </div>
        </div>

        {toastMsg && (
          <Toast
            tone="success"
            title={toastMsg}
            onDismiss={() => setToastMsg(null)}
          />
        )}

        {/* 3 CONNECTED PIPELINE CARDS (O'rganilyapti -> O'rganildi -> Unutilmaydi) */}
        <section aria-label="Takrorlash bosqichlari" className="grid gap-3 md:grid-cols-3">
          {[
            {
              key: "organilyapti",
              title: "O‘rganilyapti",
              sub: "Har kuni takrorlanadi",
              count: stageSummary.organilyapti,
              accent: "border-l-4 border-l-[#F59E0B]",
            },
            {
              key: "organildi",
              title: "O‘rganildi",
              sub: "3–4 kunda takrorlanadi",
              count: stageSummary.organildi,
              accent: "border-l-4 border-l-[#4F46E5]",
            },
            {
              key: "unutilmaydi",
              title: "Unutilmaydi",
              sub: `Mustahkam yodlangan (${stageSummary.mastered})`,
              count: stageSummary.unutilmaydi,
              accent: "border-l-4 border-l-[#22A06B]",
            },
          ].map((stage) => (
            <LummeoCard
              key={stage.key}
              padding="md"
              className={`flex items-center justify-between gap-3 ${stage.accent}`}
            >
              <div>
                <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                  {stage.title}
                </p>
                <p className="text-xs text-[var(--lm-ink-muted)]">{stage.sub}</p>
              </div>
              <span className="font-mono text-2xl font-bold text-[var(--lm-ink)]">
                {stage.count}
              </span>
            </LummeoCard>
          ))}
        </section>

        {/* REVIEW CALENDAR + TAKRORLASH VAQTI */}
        <LummeoCard padding="md" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--lm-ink)]">
                <LummeoIcon name="calendar" className="size-4 text-[var(--lm-primary)]" />
                Takrorlash taqvimi · Bugun: {calendar[0]?.dueCount ?? dailyQueue.dueCount} ta so‘z
              </p>
              <p className="text-xs text-[var(--lm-ink-muted)]">
                Keyingi 7 kunlik takrorlash rejasi
              </p>
            </div>
            <button
              type="button"
              onClick={() => void requestWebReminderPermission()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 text-xs font-bold text-[var(--lm-primary)] cursor-pointer"
            >
              <LummeoIcon name="bell" className="size-3.5" />
              Eslatmani yoqish
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {calendar.map((day) => (
              <div
                key={day.date}
                className={`flex flex-col items-center rounded-[14px] border p-2 text-center ${
                  day.isToday
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)]"
                }`}
              >
                <span className="font-mono text-[10px] font-bold text-[var(--lm-ink-muted)]">
                  {day.date.slice(5)}
                </span>
                <span className="mt-1 font-mono text-sm font-bold text-[var(--lm-ink)]">
                  {day.dueCount}
                </span>
              </div>
            ))}
          </div>
        </LummeoCard>

        {/* DIFFICULT WORDS ("Xatolar ustida ishlash") */}
        {difficultWords.length > 0 && (
          <LummeoCard
            padding="md"
            className="flex flex-wrap items-center justify-between gap-3 border-[var(--lm-danger)]/35 bg-[var(--lm-danger-soft)]"
          >
            <div>
              <p className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[var(--lm-ink)]">
                <LummeoIcon name="target" className="size-4 text-[var(--lm-danger)]" />
                Xatolar ustida ishlash ({difficultWords.length} ta qiyin so‘z)
              </p>
              <p className="text-xs text-[var(--lm-ink-secondary)]">
                2+ marta xato qilingan so‘zlarni alohida mustahkamlang.
              </p>
            </div>
            <LummeoButton
              size="sm"
              variant="destructive"
              onClick={() => setFlashcardWords(difficultWords)}
            >
              Hoziroq mashq qilish
            </LummeoButton>
          </LummeoCard>
        )}

        {/* GROUPS SECTION */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="folder" className="size-4 text-[var(--lm-primary)]" />
              So‘z guruhlari ({groups.length})
            </h2>
            <LummeoButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setEditingGroup(null);
                setGroupTitle("");
                setGroupColor(GROUP_COLORS[0]);
                setGroupModalOpen(true);
              }}
            >
              <LummeoIcon name="plus" className="size-4" />
              Yangi guruh
            </LummeoButton>
          </div>

          <div className="flex flex-wrap gap-2">
            <Chip
              selected={activeGroupId === null}
              onClick={() => {
                setActiveGroupId(null);
                setSelectedIds([]);
              }}
            >
              Barcha so‘zlar ({savedWords.length})
            </Chip>
            {groups.map((grp) => (
              <div key={grp.id} className="inline-flex items-center gap-1">
                <Chip
                  selected={activeGroupId === grp.id}
                  onClick={() => {
                    setActiveGroupId(grp.id);
                    setSelectedIds([]);
                  }}
                >
                  <span
                    className="inline-block size-2.5 rounded-full"
                    style={{ backgroundColor: grp.color }}
                  />
                  {grp.title} ({grp.wordIds.length})
                </Chip>
                {activeGroupId === grp.id && (
                  <>
                    <button
                      type="button"
                      aria-label="Guruhni tahrirlash"
                      onClick={() => {
                        setEditingGroup(grp);
                        setGroupTitle(grp.title);
                        setGroupColor(grp.color);
                        setGroupModalOpen(true);
                      }}
                      className="grid size-9 min-h-[36px] min-w-[36px] place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] cursor-pointer"
                    >
                      <LummeoIcon name="edit" className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Guruhni o‘chirish"
                      onClick={() => {
                        setGroups(deleteWordGroup(grp.id));
                        setActiveGroupId(null);
                        setToastMsg("Guruh o‘chirildi");
                      }}
                      className="grid size-9 min-h-[36px] min-w-[36px] place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-danger)] cursor-pointer"
                    >
                      <LummeoIcon name="trash" className="size-4" />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* SAVED WORDS / GROUP DETAIL (Filters, Sort, Multi-select, Game Selector) */}
        <section
          aria-label="Saqlangan so‘zlarim"
          data-testid="my-saved-words-section"
          className="space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "Barchasi"],
                  ["der", "der ■"],
                  ["die", "die ▲"],
                  ["das", "das ●"],
                  ["difficult", "Qiyin"],
                ] as const
              ).map(([k, lbl]) => (
                <Chip
                  key={k}
                  selected={filter === k}
                  onClick={() => setFilter(k)}
                >
                  {lbl}
                </Chip>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Saralash"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKind)}
                className="min-h-[40px] rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-ink)]"
              >
                <option value="recent">Oxirgi qo‘shilgan</option>
                <option value="alpha">Alifbo (A–Z)</option>
                <option value="box">Yodlash darajasi</option>
              </select>

              {visibleWords.length > 0 && (
                <LummeoButton
                  size="sm"
                  variant="amber"
                  onClick={() =>
                    setFlashcardWords(
                      selectedIds.length > 0
                        ? visibleWords.filter((w) => selectedIds.includes(w.id))
                        : visibleWords,
                    )
                  }
                >
                  <LummeoIcon name="cards" className="size-4" />
                  Kartochkalar ({selectedIds.length || visibleWords.length})
                </LummeoButton>
              )}
            </div>
          </div>

          {/* Multi-select bulk bar */}
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] px-4 py-2.5">
              <span className="text-xs font-bold text-[var(--lm-primary)]">
                {selectedIds.length} ta so‘z tanlandi
              </span>
              <div className="flex flex-wrap gap-2">
                {activeGroup && (
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setGroups(removeWordsFromGroup(activeGroup.id, selectedIds));
                      setSelectedIds([]);
                    }}
                  >
                    Guruhdan chiqarish
                  </LummeoButton>
                )}
                {!activeGroup && groups.length > 0 && (
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setGroups(addWordsToGroup(groups[0].id, selectedIds));
                      setSelectedIds([]);
                      setToastMsg(`“${groups[0].title}” guruhiga qo‘shildi`);
                    }}
                  >
                    + {groups[0].title}
                  </LummeoButton>
                )}
                <LummeoButton
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedIds([])}
                >
                  Bekor
                </LummeoButton>
              </div>
            </div>
          )}

          {visibleWords.length === 0 ? (
            <EmptyState
              pose="think"
              title="Hozircha saqlangan so‘z yo‘q"
              description="Qidirish bo‘limidan yangi nemischa so‘zlarni saqlang yoki tayyor ro‘yxatni import qiling."
              actionLabel="Lug‘atdan qidirish"
              onAction={() => router.push("/search")}
            />
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleWords.map((w) => {
                const checked = selectedIds.includes(w.id);
                return (
                  <LummeoCard
                    key={w.id}
                    padding="sm"
                    data-testid={`saved-word-${w.lemma.toLowerCase()}`}
                    className={`flex items-start justify-between gap-2 ${
                      checked ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        aria-label={`${w.lemma} ni tanlash`}
                        checked={checked}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(w.id)
                              ? prev.filter((id) => id !== w.id)
                              : [...prev, w.id],
                          )
                        }
                        className="mt-1 size-4 accent-[#4F46E5]"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {w.article ? (
                            <ArticleChip article={w.article} size="sm" />
                          ) : null}
                          <span className="font-display text-base font-bold text-[var(--lm-ink)]">
                            {w.lemma}
                          </span>
                          <Badge tone={w.mastered ? "success" : "indigo"}>
                            {w.mastered ? "Yodlangan" : "O‘rganilmoqda"}
                          </Badge>
                        </div>
                        <p className="mt-1 truncate text-xs font-medium text-[var(--lm-ink-secondary)]">
                          {w.translationUz}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`${w.lemma} talaffuzini eshitish`}
                      onClick={() =>
                        playGermanAudio(
                          w.article ? `${w.article} ${w.lemma}` : w.lemma,
                          "normal",
                        )
                      }
                      className="grid size-9 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-4" />
                    </button>
                  </LummeoCard>
                );
              })}
            </div>
          )}

          {/* Quick link to Lug'at libraries */}
          <div className="pt-2">
            <Link
              href="/vocabulary"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--lm-primary)] hover:underline"
            >
              <LummeoIcon name="book" className="size-4" />
              Mavzular, Top 3000 va Artikllar bo‘limi →
            </Link>
          </div>
        </section>
      </div>

      {/* Create / Rename Group Modal */}
      <Modal
        open={groupModalOpen}
        onClose={() => setGroupModalOpen(false)}
        title={editingGroup ? "Guruhni tahrirlash" : "Yangi guruh yaratish"}
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setGroupModalOpen(false)}>
              Bekor
            </LummeoButton>
            <LummeoButton onClick={handleSaveGroupModal}>Saqlash</LummeoButton>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Guruh nomi"
            value={groupTitle}
            onChange={(e) => setGroupTitle(e.target.value)}
            placeholder="Masalan: Goethe B1 fe’llari"
          />
          <div>
            <p className="mb-2 text-xs font-bold text-[var(--lm-ink-muted)]">
              Rang tanlang
            </p>
            <div className="flex gap-2">
              {GROUP_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Rang ${c}`}
                  onClick={() => setGroupColor(c)}
                  className={`size-9 rounded-full border-2 cursor-pointer ${
                    groupColor === c
                      ? "border-[var(--lm-ink)] scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Bulk Paste Import Modal with live matching preview */}
      <Modal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Ro‘yxatdan so‘z import qilish"
        description="Har bir qatorga bitta so‘z yozing (masalan: der Apfel - olma)"
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setImportModalOpen(false)}>
              Bekor
            </LummeoButton>
            <LummeoButton
              disabled={importPreview.length === 0}
              onClick={handleConfirmImport}
            >
              Import qilish ({importPreview.length})
            </LummeoButton>
          </>
        }
      >
        <div className="space-y-3">
          <Textarea
            label="So‘zlar ro‘yxati"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            maxChars={3000}
            placeholder={"der Apfel - olma\ndie Zeitung - gazeta\ndas Haus - uy"}
          />
          {importPreview.length > 0 && (
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-2.5">
              {importPreview.map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-[var(--lm-ink)]">
                    {row.article ? `${row.article} ` : ""}
                    {row.lemma}
                  </span>
                  <span className="truncate text-[var(--lm-ink-secondary)]">
                    {row.translationUz}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </Shell>
  );
}
