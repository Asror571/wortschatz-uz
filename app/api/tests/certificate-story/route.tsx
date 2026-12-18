import { NextRequest, NextResponse } from "next/server";
import { SITE_URL } from "@/lib/seo/site";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function clampPct(raw: string | null): number | null {
  if (raw === null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const rawName = (sp.get("name") ?? "Lummeo O‘quvchisi").trim();
  const clampedName =
    rawName.length > 28 ? `${rawName.slice(0, 27).trimEnd()}…` : rawName;
  const name = escapeXml(clampedName);
  const level = escapeXml((sp.get("level") ?? "A1").slice(0, 4));
  const score = Math.max(
    0,
    Math.min(100, Number(sp.get("score") ?? "82") || 0),
  );
  const code = escapeXml((sp.get("code") ?? "LM-DEMO-2026").slice(0, 24));

  const hPct = clampPct(sp.get("h"));
  const lPct = clampPct(sp.get("l"));
  const wPct = clampPct(sp.get("w"));
  const sPct = clampPct(sp.get("s"));

  const skillItems = [
    hPct !== null ? { label: "Hören", val: hPct } : null,
    lPct !== null ? { label: "Lesen", val: lPct } : null,
    wPct !== null ? { label: "Schreiben", val: wPct } : null,
    sPct !== null ? { label: "Sprechen", val: sPct } : null,
  ].filter((x): x is { label: string; val: number } => x !== null);

  const skillSvg = skillItems
    .map((item, idx) => {
      const y = 1180 + idx * 86;
      return `
  <rect x="100" y="${y}" width="880" height="68" rx="16" fill="#FFFFFF" fill-opacity="0.10"/>
  <text x="130" y="${y + 44}" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="600" fill="#E3E0F4">${item.label}</text>
  <text x="940" y="${y + 44}" text-anchor="end" font-family="ui-monospace, monospace" font-size="26" font-weight="800" fill="#FCD34D">${item.val}%</text>`;
    })
    .join("");

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#100F26"/>
      <stop offset="55%" stop-color="#241F5E"/>
      <stop offset="100%" stop-color="#4F46E5"/>
    </linearGradient>
    <linearGradient id="amber" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#FBBF24"/>
    </linearGradient>
  </defs>

  <rect width="1080" height="1920" fill="url(#bg)"/>
  <circle cx="940" cy="220" r="260" fill="#6366F1" fill-opacity="0.18"/>
  <circle cx="100" cy="1700" r="220" fill="#F59E0B" fill-opacity="0.12"/>

  <!-- Brand -->
  <rect x="90" y="120" width="88" height="88" rx="24" fill="url(#amber)"/>
  <text x="134" y="180" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="48" font-weight="800" fill="#100F26">L</text>
  <text x="198" y="158" font-family="system-ui, -apple-system, sans-serif" font-size="42" font-weight="800" fill="#FFFFFF">Lummeo</text>
  <text x="198" y="198" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="600" fill="#C7C4E3">Tayyorgarlik hisoboti</text>

  <!-- Headline -->
  <text x="90" y="420" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="700" letter-spacing="3" fill="#FCD34D">MEN NEMIS TILINI BILAMAN:</text>
  <text x="90" y="500" font-family="system-ui, -apple-system, sans-serif" font-size="62" font-weight="800" fill="#FFFFFF">${name}</text>

  <!-- Level + score badges -->
  <rect x="90" y="600" width="900" height="150" rx="32" fill="url(#amber)"/>
  <text x="540" y="700" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="80" font-weight="800" fill="#100F26">${level} daraja</text>

  <rect x="90" y="780" width="900" height="130" rx="28" fill="#FFFFFF" fill-opacity="0.14"/>
  <text x="540" y="864" text-anchor="middle" font-family="ui-monospace, monospace" font-size="58" font-weight="800" fill="#FFFFFF">${score} / 100</text>

  <text x="90" y="1000" font-family="system-ui, -apple-system, sans-serif" font-size="28" fill="#E3E0F4">Ausbildung / viza uchun nemis tili darajangizni</text>
  <text x="90" y="1046" font-family="system-ui, -apple-system, sans-serif" font-size="28" fill="#E3E0F4">bepul AI yordamida 10 daqiqada bilib oling.</text>

  <line x1="90" y1="1120" x2="990" y2="1120" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2"/>
  ${skillSvg}

  <!-- CTA -->
  <rect x="90" y="1620" width="900" height="130" rx="28" fill="url(#amber)"/>
  <text x="540" y="1672" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="800" fill="#100F26">${SITE_HOST}</text>
  <text x="540" y="1716" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="700" fill="#100F26">Siz ham darajangizni bepul aniqlang</text>

  <text x="540" y="1800" text-anchor="middle" font-family="ui-monospace, monospace" font-size="24" fill="#A5B4FC">Tekshirish kodi: ${code}</text>
  <text x="540" y="1840" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="20" fill="#8B87B8">Mashq natijasi — rasmiy Goethe/ÖSD/telc sertifikati emas.</text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
