import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const name = (sp.get("name") ?? "Lummeo O‘quvchisi").slice(0, 60);
  const level = (sp.get("level") ?? "A1").slice(0, 4);
  const score = Math.max(0, Math.min(100, Number(sp.get("score") ?? "82") || 0));
  const code = (sp.get("code") ?? "LM-DEMO-2026").slice(0, 24);
  const date = (sp.get("date") ?? new Date().toISOString().slice(0, 10)).slice(0, 16);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          background: "linear-gradient(135deg, #100F26 0%, #241F5E 55%, #4F46E5 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "16px",
                background: "#F59E0B",
                color: "#100F26",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 800,
              }}
            >
              L
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 800 }}>Lummeo</span>
              <span style={{ fontSize: "15px", color: "#C7C4E3" }}>
                Nemis tili daraja mashq sertifikati
              </span>
            </div>
          </div>

          <div
            style={{
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.14)",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {date}
          </div>
        </div>

        {/* Center main award */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <span style={{ fontSize: "18px", color: "#FCD34D", fontWeight: 700, letterSpacing: "2px" }}>
            TAXMINIY DARAJA NATIJASI
          </span>
          <span style={{ fontSize: "54px", fontWeight: 800 }}>{name}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginTop: "8px" }}>
            <div
              style={{
                padding: "14px 32px",
                borderRadius: "20px",
                background: "#F59E0B",
                color: "#100F26",
                fontSize: "38px",
                fontWeight: 800,
              }}
            >
              {level} (taxminiy daraja)
            </div>
            <div
              style={{
                padding: "14px 28px",
                borderRadius: "20px",
                background: "rgba(255,255,255,0.12)",
                fontSize: "32px",
                fontWeight: 700,
              }}
            >
              {score} / 100
            </div>
          </div>
        </div>

        {/* Bottom verification & disclaimer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "20px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "15px", color: "#E3E0F4" }}>
              Bu taxminiy daraja — mashq natijasi, rasmiy Goethe/ÖSD/telc imtihoni emas.
            </span>
            <span style={{ fontSize: "14px", color: "#A5B4FC" }}>
              Tekshirish: lummeo.uz/tests/verify/{code}
            </span>
          </div>
          <span style={{ fontSize: "20px", fontWeight: 700, color: "#FCD34D" }}>
            {code}
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
