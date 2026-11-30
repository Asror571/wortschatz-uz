"use client";
import { useEffect, useSyncExternalStore } from "react";
import { parseLocale } from "@/lib/i18n/locales";
import { fallbackError } from "@/lib/i18n/fallbacks";
import { captureError } from "@/lib/observability/errors";
const subscribe = () => () => {};
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useSyncExternalStore(
      subscribe,
      () => parseLocale(document.documentElement.lang),
      () => "uz" as const,
    ),
    text = fallbackError[locale];
  useEffect(() => {
    captureError(error);
  }, [error]);
  return (
    <html lang={locale}>
      <body>
        <main
          style={{
            fontFamily: "system-ui",
            maxWidth: 560,
            margin: "40px auto",
            padding: 24,
          }}
        >
          <h1>{text.title}</h1>
          <p>{text.detail}</p>
          <button
            style={{ minHeight: 48, padding: "12px 24px" }}
            onClick={reset}
          >
            {text.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
