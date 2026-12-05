import { NextRequest, NextResponse } from "next/server";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const name = escapeXml((sp.get("name") ?? "Lummeo O‘quvchisi").slice(0, 60));
  const level = escapeXml((sp.get("level") ?? "A1").slice(0, 4));
  const score = Math.max(0, Math.min(100, Number(sp.get("score") ?? "82") || 0));
  const code = escapeXml((sp.get("code") ?? "LM-DEMO-2026").slice(0, 24));
  const date = escapeXml(
    (sp.get("date") ?? new Date().toISOString().slice(0, 10)).slice(0, 16),
  );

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
  <rect x="64" y="56" width="56" height="56" rx="16" fill="url(#amber)"/>
  <text x="92" y="95" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="800" fill="#100F26">L</text>
  <text x="138" y="82" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">Lummeo</text>
  <text x="138" y="106" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="500" fill="#C7C4E3">Nemis tili daraja mashq sertifikati</text>

  <!-- Date pill -->
  <rect x="972" y="60" width="164" height="44" rx="22" fill="#FFFFFF" fill-opacity="0.14"/>
  <text x="1054" y="88" text-anchor="middle" font-family="ui-monospace, monospace" font-size="18" font-weight="700" fill="#FFFFFF">${date}</text>

  <!-- Main Award -->
  <text x="64" y="218" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" letter-spacing="2" fill="#FCD34D">TAXMINIY DARAJA NATIJASI</text>
  <text x="64" y="290" font-family="system-ui, -apple-system, sans-serif" font-size="54" font-weight="800" fill="#FFFFFF">${name}</text>

  <!-- Level badge + Score badge -->
  <rect x="64" y="330" width="440" height="76" rx="20" fill="url(#amber)"/>
  <text x="284" y="380" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="800" fill="#100F26">${level} (taxminiy daraja)</text>

  <rect x="526" y="330" width="210" height="76" rx="20" fill="#FFFFFF" fill-opacity="0.14"/>
  <text x="631" y="380" text-anchor="middle" font-family="ui-monospace, monospace" font-size="34" font-weight="800" fill="#FFFFFF">${score} / 100</text>

  <!-- Divider -->
  <line x1="64" y1="510" x2="1136" y2="510" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5"/>

  <!-- Footer & Verification -->
  <text x="64" y="548" font-family="system-ui, -apple-system, sans-serif" font-size="16" fill="#E3E0F4">Bu taxminiy daraja — mashq natijasi, rasmiy Goethe/ÖSD/telc imtihoni emas.</text>
  <text x="64" y="578" font-family="ui-monospace, monospace" font-size="15" fill="#A5B4FC">Tekshirish: wortschatz-uz.vercel.app/tests/verify/${code}</text>
  <text x="1136" y="566" text-anchor="end" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="#FCD34D">${code}</text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
