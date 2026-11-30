"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toolInput } from "./tools-common";
export type PickWord = {
  id: string;
  lemma: string;
  article: string | null;
  pos: string;
  status: string;
};
export function WordPicker({
  title,
  words,
  selected,
  onChange,
  disabled,
  allowed = () => true,
  max = 1000,
}: {
  title: string;
  words: PickWord[];
  selected: string[];
  onChange: (ids: string[]) => void;
  disabled: boolean;
  allowed?: (w: PickWord) => boolean;
  max?: number;
}) {
  const t = useTranslations("AdminTools"),
    [query, setQuery] = useState(""),
    [onlySelected, setOnlySelected] = useState(false);
  const visible = words.filter(
    (w) =>
      (!onlySelected || selected.includes(w.id)) &&
      w.lemma.toLocaleLowerCase("de").includes(query.toLocaleLowerCase("de")),
  );
  const invalid = selected.filter(
    (id) => !words.some((w) => w.id === id && allowed(w)),
  ).length;
  return (
    <fieldset className="min-w-0 rounded-xl border border-border p-3">
      <legend className="px-2 font-bold">
        {title} · {selected.length}
      </legend>
      <label className="block text-sm">
        {t("findWords", { group: title })}
        <input
          className={toolInput}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
        />
      </label>
      <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={onlySelected}
          onChange={(e) => setOnlySelected(e.target.checked)}
        />
        {t("onlySelected")}
      </label>
      {invalid ? (
        <p role="status" className="my-2 text-sm text-red-800">
          {t("invalidSelection", { count: invalid })}
        </p>
      ) : null}
      {selected.some((id) => !words.some((w) => w.id === id)) ? (
        <button
          className="quiet-link my-2"
          disabled={disabled}
          onClick={() =>
            onChange(selected.filter((id) => words.some((w) => w.id === id)))
          }
        >
          {t("removeUnavailable")}
        </button>
      ) : null}
      <div className="mt-2 grid max-h-64 gap-1 overflow-y-auto">
        {visible.slice(0, 100).map((w) => {
          const checked = selected.includes(w.id);
          return (
            <label
              className="flex min-h-11 items-center gap-3 rounded-lg border border-border p-2 text-sm"
              key={w.id}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={
                  disabled ||
                  (!checked && (!allowed(w) || selected.length >= max))
                }
                onChange={() =>
                  onChange(
                    checked
                      ? selected.filter((id) => id !== w.id)
                      : [...selected, w.id],
                  )
                }
              />
              <span className="min-w-0 break-words">
                {w.article ? `${w.article} ` : ""}
                {w.lemma}
                {checked ? (
                  <span className="ml-2 text-xs text-slate-600">
                    #{selected.indexOf(w.id) + 1}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-600">
        {t("pickerLimit", {
          shown: Math.min(100, visible.length),
          total: visible.length,
        })}
      </p>
    </fieldset>
  );
}
