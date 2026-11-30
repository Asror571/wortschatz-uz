import * as Sentry from "@sentry/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { safeError, type MetricName } from "../shared/observability/privacy";
import { appearanceSchema } from "./appearance";
import { mobileEnv } from "./env";
import { getAppLocale } from "./copy";
let allowed = false;
export async function initializeMonitoring() {
  try {
    const raw = await AsyncStorage.getItem("wortschatz.native.appearance.v1");
    allowed = appearanceSchema.parse(raw ? JSON.parse(raw) : {}).diagnostics;
    if (allowed && process.env.EXPO_PUBLIC_SENTRY_DSN)
      Sentry.init({
        dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
        enableNative: false,
        enableNativeCrashHandling: false,
        defaultIntegrations: false,
        integrations: [Sentry.reactNativeErrorHandlersIntegration()],
        tracesSampleRate: 0,
        replaysSessionSampleRate: 0,
        replaysOnErrorSampleRate: 0,
        enableAutoSessionTracking: false,
        enableAutoBreadcrumbTracking: false,
        beforeSend: (event) => (allowed ? safeError(event) : null),
      });
  } catch {
    /* Optional diagnostics never blocks learning. */
  }
}
export function setMetricConsent(value: boolean) {
  allowed = value;
}
export function nativeTrack(
  event: MetricName,
  locale: string = getAppLocale(),
) {
  if (!allowed || !mobileEnv) return;
  void fetch(mobileEnv.api + "/api/metrics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, locale, platform: "native", consent: true }),
  }).catch(() => {});
}
