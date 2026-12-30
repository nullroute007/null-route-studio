import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: Creative Tech & Engineering`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const row = { display: "flex", justifyContent: "space-between", fontSize: 24, color: "#8a8a8a" } as const;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "space-between", padding: 64, background: "#0A0A0A", color: "#F4F3EF" }}>
        <div style={row}>
          <span>CREATIVE TECH & ENGINEERING</span>
          <span>EST. BY {SITE.founder.toUpperCase()}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 150, lineHeight: 0.95, letterSpacing: -6 }}>
          <span>NULL ROUTE</span>
          <span style={{ color: "#D94E1F" }}>STUDIO</span>
        </div>
        <div style={{ ...row, borderTop: "1px solid #333", paddingTop: 24 }}>
          <span>DESIGN SYSTEMS / MOTION / BROWSER TOOLS</span>
        </div>
      </div>
    ),
    size,
  );
}