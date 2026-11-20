"use client";
import { useEffect } from "react";
import { usePreferences } from "@/lib/preferences/store";
import { MotionConfig } from "framer-motion";
import { useLearning } from "@/components/learning/provider";
export function Experience({ children }: { children: React.ReactNode }) {
  const { catalog } = useLearning();
  const guest = usePreferences((state) => state.guest);
  const theme = catalog?.settings.theme ?? guest?.theme;
  const effects = catalog?.settings.effects ?? guest?.effects;
  useEffect(() => {
    if (!theme) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      document.cookie = `wortschatz_theme=${document.documentElement.dataset.theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
      document.cookie = `wortschatz_effects=${effects === false ? "off" : "on"}; Path=/; Max-Age=31536000; SameSite=Lax`;
      document.documentElement.dataset.effects =
        effects === false ? "off" : "on";
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme, effects]);
  return (
    <MotionConfig reducedMotion={effects === false ? "always" : "user"}>
      {children}
    </MotionConfig>
  );
}
