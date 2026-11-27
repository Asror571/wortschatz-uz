import * as Sentry from "@sentry/nextjs";
import { safeError } from "./lib/observability/privacy";
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  enabled: !!process.env.SENTRY_DSN,
  defaultIntegrations: false,
  tracesSampleRate: 0,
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
  beforeSend: (event) => safeError(event),
});
