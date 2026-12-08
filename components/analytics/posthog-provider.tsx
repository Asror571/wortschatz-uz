"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { useOptionalLearning } from "@/components/learning/provider";
import {
  detectAnalyticsPlatform,
  extractCampaignAttribution,
  loadCampaignAttribution,
  persistCampaignAttribution,
} from "@/lib/analytics/campaign";
import {
  createAttemptId,
  identifyAnalyticsUser,
  resetAnalyticsUser,
  setAnalyticsContext,
  setAnalyticsTransport,
  trackAnalyticsFailure,
  trackLummeoEvent,
  trackRetentionReturnIfDue,
} from "@/lib/analytics/lummeo-analytics";
import {
  detectIsTestTraffic,
  getPostHogClientConfig,
} from "@/lib/analytics/posthog-config";

const ENTRY_SESSION_STORAGE_KEY = "lummeo_entry_sent_v1";

function stripQueryFromUrl(raw?: unknown): string | undefined {
  if (typeof raw !== "string" || !raw) return undefined;
  try {
    const parsed = new URL(raw, window.location.origin);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return raw.split(/[?#]/)[0] || undefined;
  }
}

/**
 * Full-stack PostHog analytics provider for Web and Telegram Mini App:
 * - Uses official posthog-js SDK (queues early events cleanly before network flush)
 * - Defaults to US ingest host (https://us.i.posthog.com) matching Default project 787061
 * - Safely no-ops when NEXT_PUBLIC_POSTHOG_KEY is absent or network fails
 * - Never emits PII, initData, tokens, or raw URL queries
 * - Unifies cross-platform identity on internal account ID + preserves UTM/startapp attribution
 */
export function PostHogProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const learning = useOptionalLearning();
  const initializedRef = useRef(false);
  const tabSessionIdRef = useRef<string | null>(null);
  const lastTrackedPathRef = useRef<string | null>(null);
  const prevUserIdRef = useRef<string | null>(null);
  const catalogErrorReportedRef = useRef(false);

  // 1. Capture UTM / Telegram startapp campaign params immediately & bind context
  useEffect(() => {
    if (typeof window === "undefined") return;

    const tgStartParam =
      window.Telegram?.WebApp?.initDataUnsafe?.start_param ?? null;
    const platform = detectAnalyticsPlatform();
    const extracted = extractCampaignAttribution({
      searchParams,
      telegramStartParam: tgStartParam,
      platform,
    });
    const stored =
      persistCampaignAttribution(extracted) ?? loadCampaignAttribution();

    const cfg = getPostHogClientConfig();
    let storedTestFlag: string | null = null;
    try {
      storedTestFlag = window.localStorage.getItem("lummeo_is_test");
      if (
        searchParams?.get("test_traffic") === "1" ||
        searchParams?.get("qa") === "1"
      ) {
        window.localStorage.setItem("lummeo_is_test", "1");
        storedTestFlag = "1";
      }
    } catch {
      // ignore storage errors
    }

    const isTest = detectIsTestTraffic({
      environment: cfg.environment,
      hostname: window.location.hostname,
      webdriver:
        typeof navigator !== "undefined" ? Boolean(navigator.webdriver) : false,
      searchParams,
      storedTestFlag,
    });

    setAnalyticsContext({
      platform,
      environment: cfg.environment,
      is_test: isTest,
      ...(stored?.campaign_id ? { campaign_id: stored.campaign_id } : {}),
      ...(stored?.source ? { source: stored.source } : {}),
      ...(stored?.content_variant
        ? { content_variant: stored.content_variant }
        : {}),
      locale: document.documentElement.lang || "uz",
    });
  }, [searchParams]);

  // 2. Initialize PostHog SDK once on client (non-blocking, stripped URL queries)
  useEffect(() => {
    if (typeof window === "undefined" || initializedRef.current) return;
    initializedRef.current = true;

    const cfg = getPostHogClientConfig();
    if (!cfg.enabled || !cfg.key) return;

    try {
      posthog.init(cfg.key, {
        api_host: cfg.host,
        ui_host: cfg.host.includes("eu.")
          ? "https://eu.posthog.com"
          : "https://us.posthog.com",
        person_profiles: "identified_only",
        capture_pageview: false,
        capture_pageleave: true,
        autocapture: false,
        disable_session_recording: true,
        before_send: (event) => {
          if (!event) return null;
          if (event.properties) {
            const cleanedUrl = stripQueryFromUrl(
              event.properties.$current_url,
            );
            if (cleanedUrl) event.properties.$current_url = cleanedUrl;
            else delete event.properties.$current_url;

            const cleanedRef = stripQueryFromUrl(event.properties.$referrer);
            if (cleanedRef) event.properties.$referrer = cleanedRef;
            else delete event.properties.$referrer;

            delete event.properties.query;
            delete event.properties.search_query;
            delete event.properties.initData;
            delete event.properties.token;
          }
          return event;
        },
      });

      setAnalyticsTransport({
        capture: (event, props) => {
          posthog.capture(event, props);
        },
        identify: (distinctId, props) => {
          posthog.identify(distinctId, props);
        },
        reset: () => {
          posthog.reset();
        },
        register: (props) => {
          posthog.register(props);
        },
      });
    } catch {
      // Analytics initialization failure must never interrupt the app
    }
  }, []);

  // 3. Retention milestones check on initial mount
  useEffect(() => {
    trackRetentionReturnIfDue();
  }, []);

  // 4. Unified cross-platform identity + single lummeo_entry per active session
  useEffect(() => {
    if (typeof window === "undefined") return;
    const status = learning?.status ?? "ready";
    const userId = learning?.catalog?.user?.id ?? null;
    const isPilot = Boolean(learning?.catalog?.internal_pilot);

    if (userId) {
      identifyAnalyticsUser(userId, { isPilot });
      prevUserIdRef.current = userId;
    } else if (prevUserIdRef.current && status === "ready") {
      resetAnalyticsUser();
      prevUserIdRef.current = null;
    }

    if (status === "unavailable" && !catalogErrorReportedRef.current) {
      catalogErrorReportedRef.current = true;
      trackAnalyticsFailure("catalog", "catalog_load_failed");
    } else if (status === "ready") {
      catalogErrorReportedRef.current = false;
    }

    if (status === "loading") return;

    if (!tabSessionIdRef.current) {
      try {
        const existing = window.sessionStorage.getItem(
          ENTRY_SESSION_STORAGE_KEY,
        );
        tabSessionIdRef.current = existing || createAttemptId("sess");
        if (!existing) {
          window.sessionStorage.setItem(
            ENTRY_SESSION_STORAGE_KEY,
            tabSessionIdRef.current,
          );
        }
      } catch {
        tabSessionIdRef.current = createAttemptId("sess");
      }
    }

    const platform = detectAnalyticsPlatform();
    const sessionKey = `entry:${tabSessionIdRef.current}:${platform}`;
    trackLummeoEvent(
      {
        name: "lummeo_entry",
        props: {
          path: pathname,
          entry_mode: userId ? "authenticated" : "guest",
          locale: document.documentElement.lang || "uz",
        },
      },
      { idempotencyKey: sessionKey },
    );
  }, [
    learning?.status,
    learning?.catalog?.user?.id,
    learning?.catalog?.internal_pilot,
    pathname,
  ]);

  // 5. Track clean $pageview on pathname change (without raw query strings)
  useEffect(() => {
    const cfg = getPostHogClientConfig();
    if (!cfg.enabled || !pathname) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    try {
      posthog.capture("$pageview", { path: pathname });
    } catch {
      // ignore
    }
  }, [pathname]);

  return null;
}
