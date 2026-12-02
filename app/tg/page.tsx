"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Dashboard } from "@/components/learning/dashboard";

type TgWebApp = {
  initData?: string;
  colorScheme?: "light" | "dark";
  ready?: () => void;
  expand?: () => void;
  BackButton?: {
    show?: () => void;
    hide?: () => void;
    onClick?: (cb: () => void) => void;
  };
  MainButton?: {
    setText?: (text: string) => void;
    show?: () => void;
    hide?: () => void;
    onClick?: (cb: () => void) => void;
  };
  HapticFeedback?: {
    impactOccurred?: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred?: (type: "success" | "warning" | "error") => void;
  };
};

export default function TelegramMiniAppPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const win = window as unknown as { Telegram?: { WebApp?: TgWebApp } };
    const tg = win.Telegram?.WebApp;
    if (!tg) return;

    tg.ready?.();
    tg.expand?.();

    if (tg.colorScheme === "dark" || tg.colorScheme === "light") {
      document.documentElement.setAttribute("data-theme", tg.colorScheme);
    }
    document.documentElement.setAttribute("data-tma", "true");

    tg.MainButton?.setText?.("Boshlash");
    tg.MainButton?.onClick?.(() => {
      tg.HapticFeedback?.impactOccurred?.("light");
      router.push("/study");
    });

    if (tg.initData) {
      fetch("/api/auth/telegram/webapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: tg.initData }),
      })
        .then((res) => {
          if (res.ok) {
            void queryClient.invalidateQueries({ queryKey: ["catalog"] });
            void queryClient.invalidateQueries({ queryKey: ["xp-summary"] });
            void queryClient.invalidateQueries({ queryKey: ["profile"] });
          }
        })
        .catch(() => undefined);
    }
  }, [router, queryClient]);

  return <Dashboard />;
}
