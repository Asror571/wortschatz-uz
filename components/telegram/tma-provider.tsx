"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLearning } from "@/components/learning/provider";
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
  offEvent?: (event: "viewportChanged" | "themeChanged", cb: () => void) => void;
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

  // Initialize Telegram WebApp SDK once
  useEffect(() => {
    const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
    if (!tg) return;
    const isInsideTelegram =
      Boolean(tg.initData) || (tg.platform && tg.platform !== "unknown");
    if (!isInsideTelegram) return;

    try {
      markPanelEntered();
      tg.ready?.();
      tg.expand?.();
      tg.disableVerticalSwipes?.();
      tg.MainButton?.hide?.();
      document.documentElement.dataset.tma = "true";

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

      // Deep-link support via Telegram startapp parameter
      const startParam = tg.initDataUnsafe?.start_param;
      if (startParam === "roadmap") router.replace("/roadmap");
      else if (startParam === "a0") router.replace("/a0");
      else if (startParam === "search") router.replace("/search");
      else if (startParam === "tests") router.replace("/tests");
      else if (startParam === "words") router.replace("/words");

      tg.onEvent?.("viewportChanged", syncViewport);
      tg.onEvent?.("themeChanged", syncTheme);
      return () => {
        tg.offEvent?.("viewportChanged", syncViewport);
        tg.offEvent?.("themeChanged", syncTheme);
      };
    } catch {
      // Ignore WebApp SDK initialization errors outside Telegram
    }
  }, [router]);

  // Wire Telegram native BackButton to Next.js router
  useEffect(() => {
    const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
    const backBtn = tg?.BackButton;
    if (!backBtn) return;
    const isInsideTelegram =
      Boolean(tg?.initData) || (tg?.platform && tg.platform !== "unknown");
    if (!isInsideTelegram) return;

    const handleBack = () => {
      tg?.HapticFeedback?.impactOccurred?.("light");
      router.back();
    };

    if (pathname === "/" || pathname === "/tg") {
      backBtn.hide();
    } else {
      backBtn.show();
      backBtn.onClick(handleBack);
    }

    return () => {
      backBtn.offClick(handleBack);
    };
  }, [pathname, router]);

  // Auto-authenticate seamlessly via initData inside Telegram Mini App
  useEffect(() => {
    if (attemptedAuth.current) return;
    if (status !== "ready" || catalog?.user) return;
    const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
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
        if (res.ok) {
          await refresh();
          router.refresh();
        }
      } catch {
        // Silently allow guest browsing if auto-auth fails
      }
    })();
  }, [status, catalog?.user, refresh, router]);

  return null;
}
