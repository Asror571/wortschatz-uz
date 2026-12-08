"use client";

import React, { useState } from "react";
import type { RichSearchResult } from "@/app/api/search/route";
import {
  ArticleChip,
  Badge,
  BottomSheet,
  Chip,
  Input,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Modal,
  SegmentedControl,
  Textarea,
  Toast,
} from "@/components/lummeo";

type DetailTab = "soz" | "grammatika" | "kollokatsiya";
type LangTab = "uz" | "ru" | "en";

let activeWordAudio: HTMLAudioElement | null = null;

export function playGermanAudio(
  text: string,
  speed: "normal" | "slow" = "normal",
  preGeneratedUrl?: string | null,
) {
  if (typeof window === "undefined") return;
  const trimmed = text.trim();
  if (!trimmed) return;

  if (activeWordAudio) {
    activeWordAudio.pause();
    activeWordAudio = null;
  }

  const speakFallback = () => {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(trimmed);
        utter.lang = "de-DE";
        utter.rate = speed === "slow" ? 0.68 : 0.96;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // SpeechSynthesis unavailable
    }
  };

  const url =
    speed === "normal" && preGeneratedUrl
      ? preGeneratedUrl
      : `/api/tts?text=${encodeURIComponent(trimmed)}&speed=${speed}`;

  const audio = new Audio(url);
  activeWordAudio = audio;
  audio.onerror = speakFallback;
  audio.play().catch(speakFallback);
}

export interface WordDetailContentProps {
  word: RichSearchResult;
  saved: boolean;
  mastered: boolean;
  onToggleSave: () => void;
  onToggleMastered: () => void;
  onAddToGroup: (groupTitle: string) => void;
  onReportError: (reason: "translation" | "article" | "pronunciation" | "other", comment: string) => void;
  onSelectRelatedWord: (lemma: string) => void;
  onClose?: () => void;
}

export function WordDetailContent({
  word,
  saved,
  mastered,
  onToggleSave,
  onToggleMastered,
  onAddToGroup,
  onReportError,
  onSelectRelatedWord,
  onClose,
}: WordDetailContentProps) {
  const [tab, setTab] = useState<DetailTab>("soz");
  const [langTab, setLangTab] = useState<LangTab>("uz");
  const [groupOpen, setGroupOpen] = useState(false);
  const [groupTitle, setGroupTitle] = useState("Mening so‘zlarim");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<
    "translation" | "article" | "pronunciation" | "other"
  >("translation");
  const [reportComment, setReportComment] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeTranslation =
    langTab === "uz"
      ? word.translationUz
      : langTab === "ru"
        ? word.translationRu ?? `${word.translationUz} (RU tarjima tayyorlanmoqda)`
        : word.translationEn ?? `${word.translationUz} (EN translation coming soon)`;

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {word.article ? <ArticleChip article={word.article} size="md" /> : null}
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)]">
              {word.lemma}
            </h2>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{word.pos}</Badge>
            <Badge tone="neutral">{word.cefr}</Badge>
            {word.ipa ? (
              <span className="font-mono text-xs text-[var(--lm-ink-muted)]">
                {word.ipa}
              </span>
            ) : null}
            {word.plural ? (
              <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-2 py-0.5 text-xs font-semibold text-[var(--lm-ink-secondary)]">
                <span className="font-mono text-[10px] font-bold text-[var(--lm-primary)]">
                  PL
                </span>
                {word.plural}
              </span>
            ) : null}
          </div>
        </div>
        {onClose ? (
          <button
            type="button"
            aria-label="Yopish"
            onClick={onClose}
            className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl text-[var(--lm-ink-muted)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
          >
            <LummeoIcon name="close" className="size-5" />
          </button>
        ) : null}
      </div>

      {/* Audio normal + slow */}
      <div className="flex flex-wrap items-center gap-2">
        <LummeoButton
          size="sm"
          variant="secondary"
          onClick={() =>
            playGermanAudio(
              word.article ? `${word.article} ${word.lemma}` : word.lemma,
              "normal",
              word.audioUrl,
            )
          }
        >
          <LummeoIcon name="volume" className="size-4" />
          Oddiy
        </LummeoButton>
        <LummeoButton
          size="sm"
          variant="secondary"
          onClick={() =>
            playGermanAudio(
              word.article ? `${word.article} ${word.lemma}` : word.lemma,
              "slow",
            )
          }
        >
          <LummeoIcon name="slow" className="size-4" />
          Sekin
        </LummeoButton>
        <LummeoButton
          size="sm"
          variant={saved ? "amber" : "primary"}
          onClick={() => {
            onToggleSave();
            setToastMsg(
              saved
                ? "So‘z saqlanganlardan olib tashlandi"
                : "“So‘zlarim” ro‘yxatiga saqlandi",
            );
          }}
        >
          <LummeoIcon name={saved ? "starFilled" : "star"} className="size-4" />
          {saved ? "Saqlangan" : "Saqlash"}
        </LummeoButton>
      </div>

      {toastMsg ? (
        <Toast
          tone="success"
          title={toastMsg}
          onDismiss={() => setToastMsg(null)}
        />
      ) : null}

      {/* Main Detail Tabs */}
      <SegmentedControl<DetailTab>
        ariaLabel="So‘z tafsilotlari bo‘limlari"
        value={tab}
        onChange={setTab}
        options={[
          { value: "soz", label: "So‘z" },
          { value: "grammatika", label: "Grammatika" },
          { value: "kollokatsiya", label: "Kollokatsiyalar" },
        ]}
      />

      {/* TAB 1: SO'Z */}
      {tab === "soz" && (
        <div className="flex flex-col gap-4">
          {/* Translation Tabs UZ / RU / EN */}
          <LummeoCard padding="sm" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                Tarjima
              </span>
              <div className="flex gap-1">
                {(["uz", "ru", "en"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLangTab(code)}
                    className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold uppercase cursor-pointer ${
                      langTab === code
                        ? "bg-[var(--lm-primary)] text-white"
                        : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-base font-bold leading-relaxed text-[var(--lm-ink)]">
              {activeTranslation}
            </p>
          </LummeoCard>

          {/* Memory tip */}
          <div className="rounded-[16px] border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)] p-3.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
              <LummeoIcon name="lightbulb" className="size-3.5" />
              Eslab qolish siri
            </p>
            <p className="mt-1 text-sm text-[var(--lm-ink)]">
              {word.memoryTipUz}
            </p>
          </div>

          {/* Examples with audio */}
          {word.examples.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                Misol gaplar
              </h3>
              {word.examples.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--lm-ink)]">
                      {ex.de}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                      {ex.uz}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Misolni eshitish"
                    onClick={() => playGermanAudio(ex.de, "normal")}
                    className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
                  >
                    <LummeoIcon name="volume" className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Synonyms & Antonyms */}
          {(word.synonyms.length > 0 || word.antonyms.length > 0) && (
            <div className="space-y-3">
              {word.synonyms.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                    Sinonimlar
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {word.synonyms.map((syn) => (
                      <Chip
                        key={syn}
                        onClick={() => onSelectRelatedWord(syn)}
                      >
                        {syn}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}
              {word.antonyms.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                    Antonimlar
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {word.antonyms.map((ant) => (
                      <Chip
                        key={ant}
                        onClick={() => onSelectRelatedWord(ant)}
                      >
                        {ant}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GRAMMATIKA */}
      {tab === "grammatika" && (
        <div className="flex flex-col gap-4">
          {word.declension ? (
            <LummeoCard padding="sm">
              <h3 className="mb-3 text-sm font-bold text-[var(--lm-ink)]">
                Kelishiklar jadvali (Deklination — N / A / D / G)
              </h3>
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-[var(--lm-border)]">
                  {[
                    ["Nominativ (Kim? Nima?)", word.declension.nominativ],
                    ["Akkusativ (Kimni? Nimani?)", word.declension.akkusativ],
                    ["Dativ (Kimga? Qayerda?)", word.declension.dativ],
                    ["Genitiv (Kimning?)", word.declension.genitiv],
                  ].map(([label, val]) => (
                    <tr key={label}>
                      <td className="py-2 pr-3 text-xs font-semibold text-[var(--lm-ink-muted)]">
                        {label}
                      </td>
                      <td className="py-2 font-display font-bold text-[var(--lm-ink)]">
                        {val}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </LummeoCard>
          ) : null}

          {word.verbForms ? (
            <LummeoCard padding="sm">
              <h3 className="mb-3 text-sm font-bold text-[var(--lm-ink)]">
                Fe’l tuslanishi (Konjugation)
              </h3>
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-[var(--lm-border)]">
                  <tr>
                    <td className="py-2 pr-3 text-xs font-semibold text-[var(--lm-ink-muted)]">
                      Präsens (3-shaxs)
                    </td>
                    <td className="py-2 font-display font-bold text-[var(--lm-ink)]">
                      {word.verbForms.praesens3}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-xs font-semibold text-[var(--lm-ink-muted)]">
                      Präteritum
                    </td>
                    <td className="py-2 font-display font-bold text-[var(--lm-ink)]">
                      {word.verbForms.praeteritum}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-xs font-semibold text-[var(--lm-ink-muted)]">
                      Perfekt
                    </td>
                    <td className="py-2 font-display font-bold text-[var(--lm-ink)]">
                      {word.verbForms.perfekt}
                    </td>
                  </tr>
                </tbody>
              </table>
            </LummeoCard>
          ) : null}

          {!word.declension && !word.verbForms && (
            <LummeoCard padding="sm">
              <p className="text-sm text-[var(--lm-ink-secondary)]">
                Bu so‘z ({word.pos}) o‘zgarmas shaklga ega. Uni misol gaplar
                orqali kontekstda ishlatish tavsiya etiladi.
              </p>
            </LummeoCard>
          )}
        </div>
      )}

      {/* TAB 3: KOLLOKATSIYALAR */}
      {tab === "kollokatsiya" && (
        <div className="space-y-2.5">
          {word.collocations.length > 0 ? (
            word.collocations.map((col, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5"
              >
                <div>
                  <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                    {col.de}
                  </p>
                  <p className="text-xs text-[var(--lm-ink-secondary)]">
                    {col.uz}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`${col.de} birikmasini eshitish`}
                  onClick={() => playGermanAudio(col.de, "normal")}
                  className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
                >
                  <LummeoIcon name="volume" className="size-4" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-sm text-[var(--lm-ink-muted)]">
              Ushbu so‘z uchun qo‘shimcha birikmalar tez orada qo‘shiladi.
            </p>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-wrap gap-2 border-t border-[var(--lm-border)] pt-3">
        <LummeoButton
          size="sm"
          variant="secondary"
          onClick={() => setGroupOpen(true)}
        >
          <LummeoIcon name="folder" className="size-4" />
          Guruhga qo‘shish
        </LummeoButton>
        <LummeoButton
          size="sm"
          variant={mastered ? "amber" : "secondary"}
          onClick={() => {
            onToggleMastered();
            setToastMsg(
              mastered ? "Yodlangan holati bekor qilindi" : "Yodlangan deb belgilandi",
            );
          }}
        >
          <LummeoIcon name="check" className="size-4" />
          {mastered ? "Yodlangan" : "Yodlandi"}
        </LummeoButton>
        <LummeoButton
          size="sm"
          variant="ghost"
          onClick={() => setReportOpen(true)}
        >
          <LummeoIcon name="flag" className="size-4" />
          Xato xabar berish
        </LummeoButton>
      </div>

      {/* Group Modal */}
      <Modal
        open={groupOpen}
        onClose={() => setGroupOpen(false)}
        title="Guruhga qo‘shish"
        description={`“${word.lemma}” so‘zini qaysi guruhga saqlaysiz?`}
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setGroupOpen(false)}>
              Bekor qilish
            </LummeoButton>
            <LummeoButton
              onClick={() => {
                if (groupTitle.trim()) {
                  onAddToGroup(groupTitle.trim());
                  setToastMsg(`“${groupTitle.trim()}” guruhiga qo‘shildi`);
                  setGroupOpen(false);
                }
              }}
            >
              Qo‘shish
            </LummeoButton>
          </>
        }
      >
        <Input
          label="Guruh nomi"
          value={groupTitle}
          onChange={(e) => setGroupTitle(e.target.value)}
          placeholder="Masalan: A1 Imtihon"
        />
      </Modal>

      {/* Report Error Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Xato haqida xabar berish"
        description={`“${word.lemma}” bo‘yicha aniqlagan xatoni yozing.`}
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setReportOpen(false)}>
              Bekor qilish
            </LummeoButton>
            <LummeoButton
              onClick={() => {
                onReportError(reportReason, reportComment);
                setToastMsg("Xabar yuborildi. Rahmat!");
                setReportComment("");
                setReportOpen(false);
              }}
            >
              Yuborish
            </LummeoButton>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["translation", "Tarjima"],
                ["article", "Artikl"],
                ["pronunciation", "Talaffuz"],
                ["other", "Boshqa"],
              ] as const
            ).map(([key, label]) => (
              <Chip
                key={key}
                selected={reportReason === key}
                onClick={() => setReportReason(key)}
              >
                {label}
              </Chip>
            ))}
          </div>
          <Textarea
            label="Izoh (ixtiyoriy)"
            value={reportComment}
            onChange={(e) => setReportComment(e.target.value)}
            maxChars={400}
            placeholder="To‘g‘ri variantni yozing..."
          />
        </div>
      </Modal>
    </div>
  );
}

export function WordDetailMobileSheet(
  props: WordDetailContentProps & { open: boolean; onClose: () => void },
) {
  const accessibleTitle = `${props.word.article ? `${props.word.article} ` : ""}${props.word.lemma} — lug‘at tafsiloti`;
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      ariaLabel={accessibleTitle}
    >
      <WordDetailContent {...props} onClose={undefined} />
    </BottomSheet>
  );
}
