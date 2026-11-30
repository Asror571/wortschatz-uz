import { diagnosticsEnabled } from "./client";
export function captureError(error: unknown) {
  if (diagnosticsEnabled())
    void import("@sentry/nextjs").then((sentry) =>
      sentry.captureException(error),
    );
}
