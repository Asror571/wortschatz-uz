import type { MetadataRoute } from "next";
import { getAllSeoWordSlugs } from "@/lib/search/german-search";

const SITE =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://wortschatz-uz.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes = [
    "",
    "/a0",
    "/ausbildung",
    "/words",
    "/ai-translate",
    "/hoeren",
    "/video",
    "/tests",
    "/tests/placement",
    "/tests/cefr",
    "/roadmap",
    "/tutor",
    "/about",
    "/privacy",
    "/terms",
  ].map((p) => ({
    url: `${SITE}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1.0 : 0.8,
  }));

  const wordRoutes = getAllSeoWordSlugs().map((slug) => ({
    url: `${SITE}/de/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...wordRoutes];
}
