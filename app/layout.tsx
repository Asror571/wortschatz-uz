import { Suspense } from "react";
import { PageMetrics } from "@/components/preferences/metrics";
import { PostHogProvider } from "@/components/analytics/posthog-provider";
import { Experience } from "@/components/preferences/experience";
import { cookies } from "next/headers";
import { Geist_Mono, Plus_Jakarta_Sans, Rubik } from "next/font/google";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, getLocale } from "next-intl/server";
import "./globals.css";
import { ClientStateProvider } from "@/components/learning/query-provider";
import { LearningProvider } from "@/components/learning/provider";
import { TelegramMiniAppProvider } from "@/components/telegram/tma-provider";
import { RegisterServiceWorker } from "@/components/pwa/register-sw";
import { XpFeedbackOverlay } from "@/components/xp/xp-feedback";

const displayFont = Rubik({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const uiFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const monoFont = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#4338CA" },
    { media: "(prefers-color-scheme: dark)", color: "#100F26" },
  ],
};
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("App");
  return {
    title: t("name"),
    description: t("description"),
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, statusBarStyle: "default", title: "Lummeo" },
  };
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jar = await cookies();
  const locale = await getLocale();
  const rawTheme = jar.get("wortschatz_theme")?.value;
  const theme =
    rawTheme === "dark" || rawTheme === "system" ? rawTheme : "light";
  return (
    <html
      lang={locale}
      data-theme={theme}
      data-effects={
        jar.get("wortschatz_effects")?.value === "off" ? "off" : "on"
      }
    >
      <body
        className={`${displayFont.variable} ${uiFont.variable} ${monoFont.variable}`}
      >
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
        <NextIntlClientProvider>
          <ClientStateProvider>
            <LearningProvider>
              <TelegramMiniAppProvider />
              <RegisterServiceWorker />
              <XpFeedbackOverlay />
              <Experience>
                <Suspense fallback={null}>
                  <PostHogProvider />
                </Suspense>
                <PageMetrics />
                {children}
              </Experience>
            </LearningProvider>
          </ClientStateProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
