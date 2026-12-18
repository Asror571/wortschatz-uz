import { NextRequest, NextResponse } from "next/server";
import { SITE_URL } from "@/lib/seo/site";

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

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

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const rawName = (sp.get("name") ?? "Lummeo O‘quvchisi").trim();
  const clampedName =
    rawName.length > 34 ? `${rawName.slice(0, 33).trimEnd()}…` : rawName;
  const name = escapeXml(clampedName);
  const level = escapeXml((sp.get("level") ?? "A1").slice(0, 4));
  const score = Math.max(
    0,
    Math.min(100, Number(sp.get("score") ?? "82") || 0),
  );
  const code = escapeXml((sp.get("code") ?? "LM-DEMO-2026").slice(0, 24));
  const date = escapeXml(
    (sp.get("date") ?? new Date().toISOString().slice(0, 10)).slice(0, 16),
  );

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
      const x = 64 + idx * 268;
      return `
  <rect x="${x}" y="424" width="248" height="62" rx="14" fill="#FFFFFF" fill-opacity="0.10"/>
  <text x="${x + 18}" y="462" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="600" fill="#E3E0F4">${item.label}</text>
  <text x="${x + 230}" y="462" text-anchor="end" font-family="ui-monospace, monospace" font-size="20" font-weight="800" fill="#FCD34D">${item.val}%</text>`;
    })
    .join("");

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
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

  <rect width="1200" height="630" rx="28" fill="url(#bg)"/>
  <circle cx="1060" cy="110" r="190" fill="#6366F1" fill-opacity="0.18"/>
  <circle cx="140" cy="560" r="160" fill="#F59E0B" fill-opacity="0.12"/>

  <!-- Brand Mark -->
  <rect x="64" y="52" width="56" height="56" rx="16" fill="url(#amber)"/>
  <text x="92" y="91" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="800" fill="#100F26">L</text>
  <text x="138" y="78" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">Lummeo</text>
  <text x="138" y="103" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" fill="#C7C4E3">Lummeo tayyorgarlik hisoboti</text>

  <!-- Date pill -->
  <rect x="972" y="56" width="164" height="44" rx="22" fill="#FFFFFF" fill-opacity="0.14"/>
  <text x="1054" y="84" text-anchor="middle" font-family="ui-monospace, monospace" font-size="18" font-weight="700" fill="#FFFFFF">${date}</text>

  <!-- Main Award -->
  <text x="64" y="196" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="700" letter-spacing="2" fill="#FCD34D">LUMMEO TAYYORGARLIK HISOBOTI</text>
  <text x="64" y="264" font-family="system-ui, -apple-system, sans-serif" font-size="50" font-weight="800" fill="#FFFFFF">${name}</text>

  <!-- Level badge + Score badge -->
  <rect x="64" y="304" width="440" height="76" rx="20" fill="url(#amber)"/>
  <text x="284" y="354" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="800" fill="#100F26">${level} (taxminiy daraja)</text>

  <rect x="526" y="304" width="210" height="76" rx="20" fill="#FFFFFF" fill-opacity="0.14"/>
  <text x="631" y="354" text-anchor="middle" font-family="ui-monospace, monospace" font-size="34" font-weight="800" fill="#FFFFFF">${score} / 100</text>
  ${skillSvg}

  <!-- Divider -->
  <line x1="64" y1="514" x2="1136" y2="514" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5"/>

  <!-- Footer & Verification -->
  <text x="64" y="550" font-family="system-ui, -apple-system, sans-serif" font-size="16" fill="#E3E0F4">Taxminiy daraja — mashq natijasi, rasmiy Goethe/ÖSD/telc imtihoni emas.</text>
  <text x="64" y="580" font-family="ui-monospace, monospace" font-size="15" fill="#A5B4FC">Tekshirish: ${SITE_HOST}/tests/verify/${code}</text>
  <text x="1136" y="568" text-anchor="end" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="#FCD34D">${code}</text>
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
