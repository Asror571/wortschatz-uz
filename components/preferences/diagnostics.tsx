"use client";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/primitives";
import { diagnosticsEnabled } from "@/lib/observability/client";
const subscribe = (listener: () => void) => {
  window.addEventListener("diagnostics-change", listener);
  return () => window.removeEventListener("diagnostics-change", listener);
};
export function Diagnostics() {
  const t = useTranslations("Diagnostics"),
    enabled = useSyncExternalStore(subscribe, diagnosticsEnabled, () => false);
  return (
    <Card className="mt-5 p-5">
      <label className="flex min-h-12 items-start gap-3 py-2 text-sm leading-6">
        <input
          type="checkbox"
          className="mt-1 size-5 shrink-0"
          checked={enabled}
          onChange={(event) => {
            document.cookie = `wortschatz_diagnostics=${event.target.checked ? "on" : "off"}; Path=/; Max-Age=31536000; SameSite=Lax`;
            window.dispatchEvent(new Event("diagnostics-change"));
          }}
        />
        <span>
          <strong className="block">{t("label")}</strong>
          <span className="mt-2 block text-[var(--ds-muted)]">
            {t("detail")}
          </span>
        </span>
      </label>
      <p className="mt-2 text-xs text-[var(--ds-muted)]">{t("restart")}</p>
    </Card>
  );
}
