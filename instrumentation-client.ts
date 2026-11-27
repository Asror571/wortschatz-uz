import { safeError } from "./lib/observability/privacy";
import { diagnosticsEnabled } from "./lib/observability/client";
if (process.env.NEXT_PUBLIC_SENTRY_DSN && diagnosticsEnabled()) {
  void import("@sentry/nextjs").then((Sentry) =>
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      defaultIntegrations: false,
      integrations: [Sentry.globalHandlersIntegration()],
      tracesSampleRate: 0,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0,
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
        genAI: { inputs: false, outputs: false },
      },
      beforeSendLog: () => null,
      beforeSendMetric: () => null,
      beforeSend: (event) => (diagnosticsEnabled() ? safeError(event) : null),
    }),
  );
}
