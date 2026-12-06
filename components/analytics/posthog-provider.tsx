"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackRetentionReturnIfDue } from "@/lib/analytics/lummeo-analytics";

interface PostHogClient {
  init?: (key: string, config: Record<string, unknown>) => void;
  capture?: (event: string, properties?: Record<string, unknown>) => void;
}

function getPostHog(): PostHogClient | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { posthog?: PostHogClient }).posthog;
}

/**
 * Lightweight PostHog analytics provider:
 * - Loads PostHog JS SDK from EU/US host when NEXT_PUBLIC_POSTHOG_KEY is set
 * - Captures $pageview on App Router navigation (no PII)
 * - Safely no-ops when key is not configured
 */
export function PostHogProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host =
      process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com";
    if (!key || typeof window === "undefined") return;

    if (!getPostHog()) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `${host.replace(/\/$/, "")}/static/array.js`;
      script.onload = () => {
        const ph = getPostHog();
        ph?.init?.(key, {
          api_host: host,
          person_profiles: "identified_only",
          capture_pageview: false,
          capture_pageleave: true,
          autocapture: true,
        });
        ph?.capture?.("$pageview", { path: pathname });
      };
      document.head.appendChild(script);
    }
  }, [pathname]);

  useEffect(() => {
    trackRetentionReturnIfDue();
  }, []);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
    getPostHog()?.capture?.("$pageview", {
      path: pathname,
      query: searchParams?.toString() || undefined,
    });
  }, [pathname, searchParams]);

  return null;
}
