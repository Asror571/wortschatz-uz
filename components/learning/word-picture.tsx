"use client";
import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Word } from "@/lib/learning/schema";
import { visualFor } from "@/lib/learning/visuals";
export function WordPicture({
  word,
  concealLabel = false,
  compact = false,
  onReady,
}: {
  word: Word;
  concealLabel?: boolean;
  compact?: boolean;
  onReady?: () => void;
}) {
  const t = useTranslations("Games");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = visualFor(word);
  if (!src)
    return !concealLabel && !compact && word.visual_note_uz ? (
      <aside
        className="rounded-xl border border-border bg-blue-50 p-4 text-sm text-foreground"
        aria-label={t("visualNote")}
      >
        {word.visual_note_uz}
      </aside>
    ) : null;
  return (
    <div
      aria-busy={!ready && !failed}
      className={`relative mx-auto overflow-hidden rounded-2xl bg-[#f6f2ea] ${compact ? "size-16" : "h-36 w-full max-w-64 sm:h-48"}`}
    >
      {!ready && !compact ? (
        <span
          role="status"
          className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-[#746b5e]"
        >
          {t(failed ? "imageUnavailable" : "imageLoading")}
        </span>
      ) : null}
      <Image
        src={src}
        alt={concealLabel ? "" : word.translation_uz}
        fill
        sizes={compact ? "64px" : "(max-width: 640px) 256px, 320px"}
        className={`object-contain ${ready ? "opacity-100" : "opacity-0"}`}
        onLoad={() => {
          setReady(true);
          onReady?.();
        }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
