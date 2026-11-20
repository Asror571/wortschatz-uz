import { Experience } from "@/components/preferences/experience";
import { cookies } from "next/headers";
import localFont from "next/font/local";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import "./globals.css";
import { ClientStateProvider } from "@/components/learning/query-provider";
import { LearningProvider } from "@/components/learning/provider";
const mona = localFont({
  src: "./fonts/WortSans.woff2",
  variable: "--font-mona",
  display: "swap",
  weight: "200 800",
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
  const theme =
    jar.get("wortschatz_theme")?.value === "dark" ? "dark" : "light";
  return (
    <html
      lang="uz"
      data-theme={theme}
      data-effects={
        jar.get("wortschatz_effects")?.value === "off" ? "off" : "on"
      }
    >
      <body className={mona.variable}>
        <NextIntlClientProvider>
          <ClientStateProvider>
            <LearningProvider>
              <Experience>{children}</Experience>
            </LearningProvider>
          </ClientStateProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
