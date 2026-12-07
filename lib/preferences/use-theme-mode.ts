"use client";

import { useCallback, useEffect, useState } from "react";
import { usePreferences } from "@/lib/preferences/store";

export type ResolvedTheme = "light" | "dark";

function resolveDocumentTheme(): ResolvedTheme {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.dataset.theme;
  if (attr === "dark") return "dark";
  if (attr === "light") return "light";
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

export function applyThemeMode(next: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = next;
  document.cookie = `wortschatz_theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;

  const prevGuest = usePreferences.getState().guest;
  usePreferences.getState().setGuest({
    theme: next,
    effects: prevGuest?.effects ?? true,
    session_length: prevGuest?.session_length ?? 10,
    daily_goal: prevGuest?.daily_goal ?? 10,
    typing_mode: prevGuest?.typing_mode ?? "lenient",
    autoplay: prevGuest?.autoplay ?? true,
    dark_mode: next === "dark",
  });
}

export function useThemeMode() {
  const [theme, setTheme] = useState<ResolvedTheme>("light");

  useEffect(() => {
    const sync = () => setTheme(resolveDocumentTheme());
    queueMicrotask(sync);

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ResolvedTheme = resolveDocumentTheme() === "dark" ? "light" : "dark";
    applyThemeMode(next);
    setTheme(next);
  }, []);

  return {
    theme,
    isDark: theme === "dark",
    toggleTheme,
    setThemeMode: (next: ResolvedTheme) => {
      applyThemeMode(next);
      setTheme(next);
    },
  };
}
