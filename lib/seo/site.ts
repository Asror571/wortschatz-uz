export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://lummeo.vercel.app";

export const SITE_NAME = "Lummeo";

export const SITE_DESCRIPTION =
  "Lummeo — o‘zbeklar uchun nemis tilini noldan (A0) B2 darajagacha bepul o‘rgatuvchi platforma: aqlli lug‘at, AI Repetitor, video darslar va Goethe/telc uslubidagi daraja testlari.";

export const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/lummeo-icon.svg`,
  description: SITE_DESCRIPTION,
  sameAs: ["https://t.me/lummeoo"],
} as const;

export const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "uz",
  description: SITE_DESCRIPTION,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/words?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
} as const;
