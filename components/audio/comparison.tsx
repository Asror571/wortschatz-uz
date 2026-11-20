"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { z } from "zod";
import { Shell } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { sampleSchema } from "@/lib/audio/manifest";
const schema = z.object({
  ready: z.boolean(),
  selected_voice: z.string().nullable().default(null),
  samples: z.array(sampleSchema),
  voices: z.array(z.object({ id: z.string(), gender: z.string() })),
});
export function AudioComparison() {
  const t = useTranslations("Audio");
  const { catalog } = useLearning();
  const [data, setData] = useState<z.infer<typeof schema> | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (catalog?.internal_pilot)
      void fetch("/api/audio-comparison", { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) throw new Error("audio");
          setData(schema.parse(await response.json()));
        })
        .catch(() => setError(true));
  }, [catalog?.internal_pilot]);
  return (
    <Shell>
      <h1 className="text-3xl font-bold">{t("compareTitle")}</h1>
      <p className="mt-4 leading-7 text-slate-600">{t("compareIntro")}</p>
      {!catalog?.internal_pilot ? (
        <p className="mt-6">{t("restricted")}</p>
      ) : error ? (
        <p role="alert" className="mt-6 text-red-800">
          {t("errorLoading")}
        </p>
      ) : data ? (
        <>
          <p
            role="status"
            className="my-6 rounded-xl border border-border p-4 text-sm"
          >
            {data.ready
              ? data.selected_voice
                ? t("selectedVoice", { voice: data.selected_voice })
                : t("noneSelected")
              : t("pending")}
          </p>
          <div className="space-y-4">
            {data.samples.map((sample) => (
              <article
                key={sample.source_id}
                className="rounded-xl border border-border bg-white p-5"
              >
                <h2 className="text-xl font-bold">
                  {sample.article ? `${sample.article} ` : ""}
                  {sample.lemma}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {t("spoken")}: {sample.speech_text}
                </p>
                {data.voices.map((voice) => (
                  <div key={voice.id} className="mt-4">
                    <p className="mb-2 text-sm font-semibold">{voice.id}</p>
                    <audio
                      controls
                      preload="none"
                      className="h-12 w-full"
                      src={`/api/audio-comparison/file?voice=${encodeURIComponent(voice.id)}&source=${sample.source_id}`}
                    />
                  </div>
                ))}
              </article>
            ))}
          </div>
        </>
      ) : null}
      <Link
        href="/"
        className="mt-6 inline-flex items-center text-primary underline"
      >
        {t("goHome")}
      </Link>
    </Shell>
  );
}
