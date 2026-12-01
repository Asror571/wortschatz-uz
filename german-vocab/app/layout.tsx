import { PageMetrics } from "@/components/preferences/metrics";
import { Experience } from "@/components/preferences/experience";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, getLocale } from "next-intl/server";
import "./globals.css";
import { ClientStateProvider } from "@/components/learning/query-provider";
import { LearningProvider } from "@/components/learning/provider";
const uiFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
  weight: ["400", "500", "600", "700"],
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
