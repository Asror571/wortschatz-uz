"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { captureError } from "@/lib/observability/errors";
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Error");
  useEffect(() => {
    captureError(error);
  }, [error]);
  return (
    <section role="alert" className="ds-card mx-auto m-5 max-w-xl p-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="mt-3 text-[var(--ds-muted)]">{t("detail")}</p>
      <Button className="mt-5 w-full" onClick={reset}>
        {t("retry")}
      </Button>
    </section>
  );
}
