"use client";
import { Diagnostics } from "./diagnostics";
import { Language } from "./language";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { CollectionHeader } from "@/components/study/shared";
import { usePreferences } from "@/lib/preferences/store";
import {
  preferenceInputSchema,
  type Preferences,
} from "@/lib/preferences/schema";
export function Settings() {
  const t = useTranslations("Settings");
  const { catalog, status, refresh } = useLearning();
  const [q, setQ] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<"saved" | "saveError" | null>(null);
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  const current = preferenceInputSchema.parse(catalog.settings);
  async function change(patch: Partial<Preferences>) {
    setPending(true);
    setMessage(null);
    const next = { ...current, ...patch };
    try {
      if (catalog?.user) {
        const response = await fetch("/api/learn/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        });
        if (!response.ok) throw new Error("save");
        await refresh();
      } else usePreferences.getState().setGuest(next);
      setMessage("saved");
    } catch {
      setMessage("saveError");
    } finally {
      setPending(false);
    }
  }
  const items = [
    { key: "daily_goal", group: "learning", options: [5, 10, 20] },
    { key: "session_length", group: "learning", options: [5, 10, 20] },
    { key: "typing_mode", group: "learning", options: ["lenient", "strict"] },
    { key: "theme", group: "appearance", options: ["light", "dark", "system"] },
    { key: "effects", group: "appearance", options: [true, false] },
    { key: "autoplay", group: "audio", options: [true, false] },
    { key: "audio_speed", group: "audio", options: [1, 0.75] },
  ] as const;
  return (
    <Shell>
      <CollectionHeader
        title={t("title")}
        parent="/profile"
        parentLabel={t("profile")}
      />
      <p className="mt-4 text-base leading-7 text-slate-600">
        {t(catalog.user ? "accountScope" : "guestScope")}
      </p>
      <Language />
      <Diagnostics />
      <label
        className="mt-6 block text-base font-semibold"
        htmlFor="settings-search"
      >
        {t("search")}
      </label>
      <input
        id="settings-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="mt-2 min-h-12 w-full rounded-2xl border border-border bg-white px-4 text-base"
      />
      <p
        role="status"
        aria-live="polite"
        className="my-4 min-h-7 text-base font-semibold text-primary"
      >
        {pending ? t("saving") : message ? t(message) : null}
      </p>
      <div className="space-y-5">
        {(["learning", "appearance", "audio"] as const).map((group) => {
          const visible = items.filter(
            (item) =>
              item.group === group &&
              `${t(item.key)} ${t(group)}`
                .toLocaleLowerCase()
                .includes(q.toLocaleLowerCase()),
          );
          return visible.length ? (
            <section key={group} className="surface p-5 sm:p-6">
              <h2 className="text-xl font-bold">{t(group)}</h2>
              <div className="mt-3 divide-y divide-border">
                {visible.map((item) => (
                  <label
                    key={item.key}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <span className="min-w-0 flex-1 text-base font-semibold">
                      {t(item.key)}
                    </span>
                    <select
                      disabled={pending}
                      aria-label={t(item.key)}
                      value={String(current[item.key])}
                      onChange={(e) => {
                        const option = item.options.find(
                          (v) => String(v) === e.target.value,
                        );
                        if (option !== undefined)
                          void change({ [item.key]: option });
                      }}
                      className="min-h-12 max-w-full rounded-full border border-border bg-white px-4 text-base"
                    >
                      {item.options.map((option) => (
                        <option key={String(option)} value={String(option)}>
                          {typeof option === "boolean"
                            ? t(option ? "on" : "off")
                            : item.key === "daily_goal" ||
                                item.key === "session_length"
                              ? t("wordCount", { count: Number(option) })
                              : t(
                                  `options.${String(option).replace(".", "_")}`,
                                )}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </section>
          ) : null;
        })}
      </div>
      {!items.some((item) =>
        `${t(item.key)} ${t(item.group)}`
          .toLocaleLowerCase()
          .includes(q.toLocaleLowerCase()),
      ) ? (
        <p className="surface mt-4 p-5 text-base">{t("noResults")}</p>
      ) : null}
    </Shell>
  );
}
