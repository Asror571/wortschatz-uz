import { PageMetrics } from "@/components/preferences/metrics";
import { Experience } from "@/components/preferences/experience";
import { cookies } from "next/headers";
import localFont from "next/font/local";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, getLocale } from "next-intl/server";
import "./globals.css";
import { ClientStateProvider } from "@/components/learning/query-provider";
import { LearningProvider } from "@/components/learning/provider";
const uiFont = localFont({
  src: "./fonts/NotoSans-UI.woff2",
  variable: "--font-ui",
  display: "swap",
  weight: "100 900",
});
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("App");
  return { title: t("name"), description: t("description") };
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
        <NextIntlClientProvider>
          <ClientStateProvider>
            <LearningProvider>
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
