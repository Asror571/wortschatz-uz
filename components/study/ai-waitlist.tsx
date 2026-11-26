"use client";
import { track } from "@/lib/observability/client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { Button } from "@/components/ui/button";
import { Card, Badge } from "@/components/ui/primitives";
import { Icon } from "@/components/design/icon";
import { callSpeak } from "@/lib/speak/controller";
export function AiWaitlist({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("Speak"),
    { catalog } = useLearning();
  const [consent, setConsent] = useState(false),
    [joined, setJoined] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  useEffect(() => {
    if (compact || !catalog?.user) return;
    let active = true;
    void callSpeak("", { action: "state" })
      .then((next) => {
        if (active) setJoined(next.waitlisted);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [catalog?.user, compact]);
  async function save() {
    setBusy(true);
    setError(false);
    try {
      const next = await callSpeak(
        "",
        joined
          ? { action: "unwaitlist" }
          : { action: "waitlist", consent: true },
      );
      if (!joined && next.waitlisted) track("waitlist_joined");
      setJoined(next.waitlisted);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="path-icon">
          <Icon name="spark" />
        </span>
        <Badge tone="accent">{t("soon")}</Badge>
      </div>
      <h2 className="mt-4 text-xl font-bold">{t("ai")}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)]">
        {t("aiDetail")}
      </p>
      {compact ? (
        <Link href="/speak#ai" className="quiet-link mt-4">
          {t("notify")}
          <Icon name="arrow" />
        </Link>
      ) : !catalog?.user ? (
        <Link href="/login" className="primary-link mt-5 w-full">
          {t("login")}
        </Link>
      ) : (
        <>
          {joined ? (
            <p role="status" className="mt-4 text-sm text-[var(--ds-green)]">
              {t("waitlisted")}
            </p>
          ) : (
            <label className="mt-4 flex min-h-12 items-start gap-3 py-2 text-sm leading-6">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              {t("consent")}
            </label>
          )}
          <Button
            className="mt-4 w-full"
            variant="outline"
            loading={busy}
            disabled={busy || (!consent && !joined)}
            onClick={() => void save()}
          >
            {t(joined ? "withdraw" : "notify")}
          </Button>
          {error ? (
            <p role="alert" className="mt-3 text-sm text-[var(--ds-red)]">
              {t("network")}
            </p>
          ) : null}
        </>
      )}
    </Card>
  );
}
