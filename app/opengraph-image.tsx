import { ImageResponse } from "next/og";

export const alt = "SAËR — Saer Sarr, Référent digital à Dakar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "74px 88px",
      color: "#1d1b18",
      background: "linear-gradient(135deg, #f8f5ee 0%, #eee8dc 100%)",
      fontFamily: "Georgia, serif",
    }}>
      <div style={{ fontSize: 36, letterSpacing: 12, color: "#8f6f4a" }}>SAËR</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontSize: 66, lineHeight: 1.08 }}>Saer Sarr</div>
        <div style={{ fontFamily: "Arial, sans-serif", fontSize: 29, color: "#61594f" }}>Référent digital · UX/UI · Communication digitale</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Arial, sans-serif", fontSize: 22, color: "#766e63" }}>
        <span>Portfolio professionnel</span>
        <span>Dakar, Sénégal</span>
      </div>
    </div>,
    size,
  );
}
