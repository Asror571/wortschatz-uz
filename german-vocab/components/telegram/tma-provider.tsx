"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLearning } from "@/components/learning/provider";

interface TgWebApp {
  initData?: string;
  platform?: string;
  colorScheme?: "light" | "dark";
  viewportStableHeight?: number;
  ready?: () => void;
  expand?: () => void;
  onEvent?: (event: "viewportChanged" | "themeChanged", cb: () => void) => void;
  offEvent?: (event: "viewportChanged" | "themeChanged", cb: () => void) => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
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
      tg.ready?.();
      tg.expand?.();
      document.documentElement.dataset.tma = "true";
      const syncViewport = () => {
        if (tg.viewportStableHeight) {
          document.documentElement.style.setProperty(
            "--tg-viewport-stable-height",
            `${tg.viewportStableHeight}px`,
          );
        }
      };
      const syncTheme = () => {
        if (tg.colorScheme && !document.cookie.includes("wortschatz_theme=")) {
          document.documentElement.dataset.theme = tg.colorScheme;
        }
      };
      syncViewport();
      syncTheme();
      tg.onEvent?.("viewportChanged", syncViewport);
      tg.onEvent?.("themeChanged", syncTheme);
      return () => {
        tg.offEvent?.("viewportChanged", syncViewport);
        tg.offEvent?.("themeChanged", syncTheme);
      };
    } catch {
      // Ignore WebApp SDK initialization errors outside Telegram
    }
  }, []);

  // Wire Telegram native BackButton to Next.js router
  useEffect(() => {
    const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
    const backBtn = tg?.BackButton;
    if (!backBtn) return;
    const isInsideTelegram =
      Boolean(tg?.initData) || (tg?.platform && tg.platform !== "unknown");
    if (!isInsideTelegram) return;

    const handleBack = () => {
      router.back();
    };

    if (pathname === "/") {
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
