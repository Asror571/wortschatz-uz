"use client";

import React, { useState } from "react";
import {
  ArticleChip,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Modal,
  SegmentedControl,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { VoiceInputButton } from "./voice-input";
import { playGermanAudio } from "./word-detail-sheet";

export type TranslatorTool = "sentence" | "image" | "voice" | null;

interface OcrWord {
  lemma: string;
  article?: "der" | "die" | "das" | null;
  translationUz: string;
  pos: string;
  box?: { x: number; y: number; w: number; h: number };
}

export function TranslatorsModal({
  tool,
  onClose,
  onOpenWordLemma,
  onSaveManyWords,
}: {
  tool: TranslatorTool;
  onClose: () => void;
  onOpenWordLemma: (lemma: string) => void;
  onSaveManyWords: (words: OcrWord[]) => void;
}) {
  // 1. AI Sentence Translator state
  const [dir, setDir] = useState<"de-uz" | "uz-de">("de-uz");
  const [sentence, setSentence] = useState("");
  const [sentenceBusy, setSentenceBusy] = useState(false);
  const [sentenceErr, setSentenceErr] = useState<string | null>(null);
  const [sentenceResult, setSentenceResult] = useState<{
    translation: string;
    noteUz: string;
    grammarBreakdownUz?: Array<{
      part: string;
      roleUz: string;
      explanationUz: string;
    }>;
  } | null>(null);

  // 2. Image OCR Translator state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrErr, setOcrErr] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<{
    extractedTextDe: string;
    fullTranslationUz: string;
    words: OcrWord[];
  } | null>(null);
  const [savedAllToast, setSavedAllToast] = useState(false);

  // 3. Voice Translator state
  const [voiceDir, setVoiceDir] = useState<"de-uz" | "uz-de">("de-uz");
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [voiceErr, setVoiceErr] = useState<string | null>(null);
  const [voiceResult, setVoiceResult] = useState<{
    translation: string;
    germanTextForTts: string;
    noteUz: string;
  } | null>(null);

  async function runSentenceTranslate() {
    if (!sentence.trim()) return;
    setSentenceBusy(true);
    setSentenceErr(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sentence.trim(),
          direction: dir,
          style: "natural",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSentenceErr(data.error ?? "Tarjima qilib bo‘lmadi.");
        return;
      }
      setSentenceResult(data);
    } catch {
      setSentenceErr("Tarmoq xatoligi yuz berdi.");
    } finally {
      setSentenceBusy(false);
    }
  }

  async function handleImageFile(file: File) {
    setOcrErr(null);
    setOcrResult(null);
    setOcrBusy(true);
    setSavedAllToast(false);
    const reader = new FileReader();
    reader.onerror = () => {
      setOcrBusy(false);
      setOcrErr("Rasm faylini o‘qib bo‘lmadi.");
    };
    reader.onload = async () => {
      const dataUrl = String(reader.result ?? "");
      setPreviewUrl(dataUrl);
      try {
        const res = await fetch("/api/translate/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageDataUrl: dataUrl }),
        });
        const data = await res.json();
        if (!res.ok) {
          setOcrErr(data.error ?? "Rasmni tahlil qilib bo‘lmadi.");
          return;
        }
        setOcrResult(data);
      } catch {
        setOcrErr("Rasm yuklashda xatolik yuz berdi.");
      } finally {
        setOcrBusy(false);
      }
    };
    reader.readAsDataURL(file);
  }

  async function runVoiceTranslate(spokenText: string) {
    if (!spokenText.trim()) return;
    setVoiceTranscript(spokenText);
    setVoiceBusy(true);
    setVoiceErr(null);
    try {
      const res = await fetch("/api/translate/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: spokenText.trim(),
          direction: voiceDir,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVoiceErr(data.error ?? "Ovozli tarjimada xatolik.");
        return;
      }
      setVoiceResult(data);
    } catch {
      setVoiceErr("Tarmoq xatoligi yuz berdi.");
    } finally {
      setVoiceBusy(false);
    }
  }

  if (!tool) return null;

  const title =
    tool === "sentence"
      ? "Gaplarni tarjima qilish"
      : tool === "image"
        ? "Rasmdan tarjima"
        : "Ovozli tarjima";

  return (
    <Modal
      open={Boolean(tool)}
      onClose={onClose}
      title={title}
      className="max-w-xl max-h-[90dvh] overflow-y-auto"
    >
      {/* 1. AI SENTENCE TRANSLATOR */}
      {tool === "sentence" && (
        <div className="space-y-4">
          <SegmentedControl
            value={dir}
            onChange={setDir}
            options={[
              { value: "de-uz", label: "Nemischa → O‘zbekcha" },
              { value: "uz-de", label: "O‘zbekcha → Nemischa" },
            ]}
          />
          <Textarea
            label="Gap yoki matn kiriting"
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            maxChars={1500}
            placeholder={
              dir === "de-uz"
                ? "Masalan: Ich möchte morgen nach Berlin fahren."
                : "Masalan: Men ertaga Berlinga bormoqchiman."
            }
          />
          {sentenceErr ? (
            <Toast tone="error" title={sentenceErr} />
          ) : null}
          <LummeoButton
            fullWidth
            loading={sentenceBusy}
            disabled={!sentence.trim()}
            onClick={() => void runSentenceTranslate()}
          >
            Tarjima va AI tushuntirish
          </LummeoButton>

          {sentenceResult && (
            <div className="space-y-3">
              <LummeoCard padding="sm" variant="tinted">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-primary)]">
                      Tarjima
                    </p>
                    <p className="mt-1 text-base font-bold text-[var(--lm-ink)]">
                      {sentenceResult.translation}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Talaffuzni eshitish"
                    onClick={() =>
                      playGermanAudio(
                        dir === "uz-de" ? sentenceResult.translation : sentence,
                        "normal",
                      )
                    }
                    className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
                  >
                    <LummeoIcon name="volume" className="size-4" />
                  </button>
                </div>
                {sentenceResult.noteUz ? (
                  <p className="mt-2 text-xs text-[var(--lm-ink-secondary)]">
                    {sentenceResult.noteUz}
                  </p>
                ) : null}
              </LummeoCard>

              {sentenceResult.grammarBreakdownUz &&
                sentenceResult.grammarBreakdownUz.length > 0 && (
                  <div className="space-y-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                      <LummeoIcon name="sparkles" className="size-3.5 text-[var(--lm-primary)]" />
                      Grammatik tahlil (kelishik, so‘z tartibi, fe’l)
                    </p>
                    {sentenceResult.grammarBreakdownUz.map((g, i) => (
                      <div
                        key={i}
                        className="rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-[var(--lm-primary)]">
                            {g.part}
                          </span>
                          <span className="rounded-full bg-[var(--lm-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--lm-ink-secondary)]">
                            {g.roleUz}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                          {g.explanationUz}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          )}
        </div>
      )}

      {/* 2. IMAGE OCR TRANSLATOR */}
      {tool === "image" && (
        <div className="space-y-4">
          <label className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center rounded-[18px] border-2 border-dashed border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] p-4 text-center hover:border-[var(--lm-primary)]">
            <span
              className="grid size-10 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
              aria-hidden="true"
            >
              <LummeoIcon name="camera" className="size-5" />
            </span>
            <span className="mt-2 text-sm font-bold text-[var(--lm-ink)]">
              Rasm tanlang yoki kameradan oling
            </span>
            <span className="text-xs text-[var(--lm-ink-muted)]">
              Kitob, menyu yoki belgidagi nemischa so‘zlarni aniqlaymiz
            </span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImageFile(f);
              }}
            />
          </label>

          {ocrBusy && (
            <p className="text-center text-sm font-semibold text-[var(--lm-primary)]">
              Rasmdagi nemischa so‘zlar aniqlanmoqda...
            </p>
          )}
          {ocrErr && <Toast tone="error" title={ocrErr} />}

          {previewUrl && ocrResult && (
            <div className="space-y-3">
              {/* Highlighted word overlays on photo */}
              <div className="relative overflow-hidden rounded-[18px] border border-[var(--lm-border)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Yuklangan rasm"
                  className="max-h-60 w-full object-cover"
                />
                {ocrResult.words.map((w, idx) =>
                  w.box ? (
                    <button
                      key={`${w.lemma}-${idx}`}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenWordLemma(w.lemma);
                      }}
                      style={{
                        left: `${w.box.x}%`,
                        top: `${w.box.y}%`,
                      }}
                      className="absolute rounded-lg border border-[#F59E0B] bg-[#4F46E5]/90 px-2 py-0.5 text-xs font-bold text-white shadow-md hover:scale-105 cursor-pointer"
                    >
                      {w.article ? `${w.article} ` : ""}
                      {w.lemma}
                    </button>
                  ) : null,
                )}
              </div>

              <LummeoCard padding="sm">
                <p className="text-xs font-bold text-[var(--lm-ink-muted)]">
                  To‘liq tarjima
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--lm-ink)]">
                  {ocrResult.fullTranslationUz}
                </p>
              </LummeoCard>

              {ocrResult.words.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                      Aniqlangan so‘zlar ({ocrResult.words.length})
                    </span>
                    <LummeoButton
                      size="sm"
                      variant="amber"
                      onClick={() => {
                        onSaveManyWords(ocrResult.words);
                        setSavedAllToast(true);
                      }}
                    >
                      Barchasini saqlash
                    </LummeoButton>
                  </div>
                  {savedAllToast && (
                    <Toast
                      tone="success"
                      title="Barcha so‘zlar “So‘zlarim”ga saqlandi!"
                    />
                  )}
                  <div className="grid gap-2">
                    {ocrResult.words.map((w, idx) => (
                      <button
                        key={`${w.lemma}-list-${idx}`}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenWordLemma(w.lemma);
                        }}
                        className="flex min-h-[48px] items-center justify-between gap-2 rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3.5 py-2 text-left hover:border-[var(--lm-primary)] cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          {w.article ? (
                            <ArticleChip article={w.article} size="sm" />
                          ) : null}
                          <span className="font-display text-sm font-bold text-[var(--lm-ink)]">
                            {w.lemma}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-[var(--lm-ink-secondary)]">
                          {w.translationUz} →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. VOICE TRANSLATOR */}
      {tool === "voice" && (
        <div className="space-y-4">
          <SegmentedControl
            value={voiceDir}
            onChange={setVoiceDir}
            options={[
              { value: "de-uz", label: "Nemischa (de-DE)" },
              { value: "uz-de", label: "O‘zbekcha (uz-UZ)" },
            ]}
          />
          <div className="flex items-center gap-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4">
            <VoiceInputButton
              locale={voiceDir === "de-uz" ? "de-DE" : "uz-UZ"}
              onTranscript={(text) => void runVoiceTranslate(text)}
              onUnsupported={(msg) => setVoiceErr(msg)}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[var(--lm-ink)]">
                Mikrofonni bosib gapiring
              </p>
              <p className="text-xs text-[var(--lm-ink-muted)]">
                Yoki quyida matnni qo‘lda yozib tarjima qiling
              </p>
            </div>
          </div>

          <Textarea
            label="Eshitilgan matn"
            value={voiceTranscript}
            onChange={(e) => setVoiceTranscript(e.target.value)}
            maxChars={800}
            placeholder="Masalan: Guten Morgen, wie geht es Ihnen?"
          />

          {voiceErr && <Toast tone="warning" title={voiceErr} />}

          <LummeoButton
            fullWidth
            loading={voiceBusy}
            disabled={!voiceTranscript.trim()}
            onClick={() => void runVoiceTranslate(voiceTranscript)}
          >
            Tarjima qilish va eshitish
          </LummeoButton>

          {voiceResult && (
            <LummeoCard padding="sm" variant="tinted" className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-primary)]">
                Tarjima
              </p>
              <p className="text-base font-bold text-[var(--lm-ink)]">
                {voiceResult.translation}
              </p>
              {voiceResult.germanTextForTts ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      playGermanAudio(voiceResult.germanTextForTts, "normal")
                    }
                  >
                    <LummeoIcon name="volume" className="size-4" />
                    Oddiy eshitish
                  </LummeoButton>
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      playGermanAudio(voiceResult.germanTextForTts, "slow")
                    }
                  >
                    <LummeoIcon name="slow" className="size-4" />
                    Sekin eshitish
                  </LummeoButton>
                </div>
              ) : null}
            </LummeoCard>
          )}
        </div>
      )}
    </Modal>
  );
}
