import { PageMetrics } from "@/components/preferences/metrics";
import { Experience } from "@/components/preferences/experience";
import { cookies } from "next/headers";
import { Nunito } from "next/font/google";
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
const uiFont = Nunito({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
  weight: ["400", "700", "800", "900"],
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
  const theme =
    jar.get("wortschatz_theme")?.value === "dark" ? "dark" : "light";
  return (
    <html
      lang={locale}
      data-theme={theme}
      data-effects={
        jar.get("wortschatz_effects")?.value === "off" ? "off" : "on"
      }
    >
      <body className={uiFont.variable}>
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
