"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname, useRouter } from "next/navigation";
import { useLearning } from "@/components/learning/provider";
import {
  parseTelegramStartParam,
  persistCampaignAttribution,
} from "@/lib/analytics/campaign";
import {
  setAnalyticsContext,
  trackAnalyticsFailure,
} from "@/lib/analytics/lummeo-analytics";
import { markPanelEntered } from "@/lib/auth/panel-gate";

interface TgSafeAreaInset {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

interface TgWebApp {
  initData?: string;
  initDataUnsafe?: {
    start_param?: string;
    user?: {
      id?: number;
      first_name?: string;
      username?: string;
    };
  };
  platform?: string;
  colorScheme?: "light" | "dark";
  viewportStableHeight?: number;
  safeAreaInset?: TgSafeAreaInset;
  contentSafeAreaInset?: TgSafeAreaInset;
  ready?: () => void;
  expand?: () => void;
  disableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  onEvent?: (event: "viewportChanged" | "themeChanged", cb: () => void) => void;
  offEvent?: (
    event: "viewportChanged" | "themeChanged",
    cb: () => void,
  ) => void;
  HapticFeedback?: {
    impactOccurred?: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred?: (type: "success" | "warning" | "error") => void;
  };
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  MainButton?: {
    hide?: () => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TgWebApp;
    };
  }
}

export function TelegramMiniAppProvider() {
  const pathname = usePathname();
  const router = useRouter();
  const { catalog, status, refresh } = useLearning();
  const attemptedAuth = useRef(false);
  const pendingStartRouteRef = useRef<string | null>(null);
  const [sdkReady, setSdkReady] = useState(false);

  // Initialize Telegram WebApp SDK once
  useEffect(() => {
    const tg =
      typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
    if (!tg) return;
    const isInsideTelegram =
      Boolean(tg.initData) || (tg.platform && tg.platform !== "unknown");
    if (!isInsideTelegram) return;

    try {
      tg.ready?.();
      tg.expand?.();
      tg.disableVerticalSwipes?.();
      tg.MainButton?.hide?.();
      document.documentElement.dataset.tma = "true";
      setAnalyticsContext({ platform: "telegram_mini_app" });

      const syncViewport = () => {
        if (tg.viewportStableHeight) {
          document.documentElement.style.setProperty(
            "--tg-viewport-stable-height",
            `${tg.viewportStableHeight}px`,
          );
        }
        const topInset =
          (tg.safeAreaInset?.top ?? 0) + (tg.contentSafeAreaInset?.top ?? 0);
        const bottomInset =
          (tg.safeAreaInset?.bottom ?? 0) +
          (tg.contentSafeAreaInset?.bottom ?? 0);
        document.documentElement.style.setProperty(
          "--tma-safe-top",
          `${topInset}px`,
        );
        document.documentElement.style.setProperty(
          "--tma-safe-bottom",
          `${bottomInset}px`,
        );
      };
      const syncTheme = () => {
        const scheme = tg.colorScheme ?? "light";
        if (tg.colorScheme && !document.cookie.includes("wortschatz_theme=")) {
          document.documentElement.dataset.theme = scheme;
        }
        const activeTheme = document.documentElement.dataset.theme;
        const chromeBg = activeTheme === "dark" ? "#100F26" : "#F8F7FC";
        tg.setHeaderColor?.(chromeBg);
        tg.setBackgroundColor?.(chromeBg);
      };
      syncViewport();
      syncTheme();

      const themeObserver = new MutationObserver(() => {
        const activeTheme = document.documentElement.dataset.theme;
        const chromeBg = activeTheme === "dark" ? "#100F26" : "#F8F7FC";
        tg.setHeaderColor?.(chromeBg);
        tg.setBackgroundColor?.(chromeBg);
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });

      // Deep-link + campaign attribution support via Telegram startapp parameter
      const startParam = tg.initDataUnsafe?.start_param;
      const parsedStart = parseTelegramStartParam(startParam);
      if (
        parsedStart.attribution.campaign_id ||
        parsedStart.attribution.source ||
        parsedStart.attribution.content_variant
      ) {
        const stored = persistCampaignAttribution({
          source: "telegram_mini_app",
          ...parsedStart.attribution,
        });
        if (stored) {
          setAnalyticsContext({
            platform: "telegram_mini_app",
            ...(stored.campaign_id ? { campaign_id: stored.campaign_id } : {}),
            ...(stored.source ? { source: stored.source } : {}),
            ...(stored.content_variant
              ? { content_variant: stored.content_variant }
              : {}),
          });
        }
      }
      if (parsedStart.route) {
        if (!tg.initData || catalog?.user) {
          router.replace(parsedStart.route);
        } else {
          pendingStartRouteRef.current = parsedStart.route;
        }
      }

      tg.onEvent?.("viewportChanged", syncViewport);
      tg.onEvent?.("themeChanged", syncTheme);
      return () => {
        themeObserver.disconnect();
        tg.offEvent?.("viewportChanged", syncViewport);
        tg.offEvent?.("themeChanged", syncTheme);
      };
    } catch {
      // Ignore WebApp SDK initialization errors outside Telegram
    }
  }, [router, sdkReady]);

  // Wire Telegram native BackButton to Next.js router
  useEffect(() => {
    const tg =
      typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
    const backBtn = tg?.BackButton;
    if (!backBtn) return;
    const isInsideTelegram =
      Boolean(tg?.initData) || (tg?.platform && tg.platform !== "unknown");
    if (!isInsideTelegram) return;

    const handleBack = () => {
      tg?.HapticFeedback?.impactOccurred?.("light");
      if (window.history.length > 1) {
        router.back();
      } else {
        router.replace("/tg");
      }
    };

    const TOP_LEVEL_ROUTES = new Set([
      "/",
      "/tg",
      "/search",
      "/roadmap",
      "/words",
      "/mock",
      "/profile",
    ]);
    if (TOP_LEVEL_ROUTES.has(pathname)) {
      backBtn.hide();
    } else {
      backBtn.show();
      backBtn.onClick(handleBack);
    }

    return () => {
      backBtn.offClick(handleBack);
    };
  }, [pathname, router, sdkReady]);

  // Auto-authenticate seamlessly via initData inside Telegram Mini App
  useEffect(() => {
    if (catalog?.user && pendingStartRouteRef.current) {
      const target = pendingStartRouteRef.current;
      pendingStartRouteRef.current = null;
      if (pathname !== target) {
        router.replace(target);
      }
      return;
    }
    if (attemptedAuth.current) return;
    if (status !== "ready" || catalog?.user) return;
    const tg =
      typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
    const initData = tg?.initData;
    if (!initData) return;

    attemptedAuth.current = true;
    void (async () => {
      try {
        const res = await fetch("/api/auth/telegram/webapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData }),
        });
        const targetAfterAuth = pendingStartRouteRef.current;
        pendingStartRouteRef.current = null;
        if (res.ok) {
          markPanelEntered();
          const json = (await res.json().catch(() => ({}))) as {
            user?: { onboardingCompleted?: boolean };
          };
          await refresh();
          if (
            json.user?.onboardingCompleted === false &&
            pathname !== "/onboarding"
          ) {
            router.replace("/onboarding");
          } else if (targetAfterAuth && pathname !== targetAfterAuth) {
            router.replace(targetAfterAuth);
          } else {
            router.refresh();
          }
        } else {
          trackAnalyticsFailure("auth", "webapp_auth_failed");
          window.dispatchEvent(new Event("lummeo:tma-auth-failed"));
        }
      } catch {
        trackAnalyticsFailure("auth", "webapp_auth_error");
        window.dispatchEvent(new Event("lummeo:tma-auth-failed"));
      }
    })();
  }, [status, catalog?.user, refresh, router, pathname, sdkReady]);

  return (
    <Script
      src="https://telegram.org/js/telegram-web-app.js"
      strategy="afterInteractive"
      onLoad={() => setSdkReady(true)}
    />
  );
}
