import { Suspense } from "react";
import dynamic from "next/dynamic";
import { PageMetrics } from "@/components/preferences/metrics";
import { Experience } from "@/components/preferences/experience";
import { cookies } from "next/headers";
import { Geist_Mono, Inter, Outfit } from "next/font/google";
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
import { serializeJsonLd } from "@/lib/security/request";
import {
  SITE_URL,
  SITE_DESCRIPTION,
  ORGANIZATION_JSON_LD,
  WEBSITE_JSON_LD,
} from "@/lib/seo/site";

const PostHogProvider = dynamic(() =>
  import("@/components/analytics/posthog-provider").then(
    (mod) => mod.PostHogProvider,
  ),
);

const displayFont = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const uiFont = Inter({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
  weight: ["400", "500", "600", "700"],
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
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${t("name")} — Nemis tilini noldan B2 gacha bepul o‘rganing`,
      template: `%s | ${t("name")}`,
    },
    description: SITE_DESCRIPTION,
    keywords: [
      "nemis tili o'rganish",
      "nemis tili onlayn",
      "Ausbildung uchun nemis tili",
      "Goethe A1 tayyorlov",
      "telc tayyorgarlik",
      "nemischa-o'zbekcha lug'at",
      "Lummeo",
    ],
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, statusBarStyle: "default", title: "Lummeo" },
    openGraph: {
      siteName: t("name"),
      type: "website",
      locale: "uz_UZ",
      url: SITE_URL,
      title: `${t("name")} — Nemis tilini noldan B2 gacha bepul o‘rganing`,
      description: SITE_DESCRIPTION,
    },
    twitter: {
      card: "summary_large_image",
      title: `${t("name")} — Nemis tilini noldan B2 gacha bepul o‘rganing`,
      description: SITE_DESCRIPTION,
    },
    alternates: { canonical: "/" },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(ORGANIZATION_JSON_LD),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(WEBSITE_JSON_LD),
          }}
        />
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
