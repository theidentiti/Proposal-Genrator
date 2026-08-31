import { ImageResponse } from "next/og";

export const alt = "Proposal Generator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same brand values as .marketing-theme in globals.css -- ImageResponse
// renders in its own context (satori), not real DOM/CSS, so it can't read
// the CSS custom properties and needs the literal hex values instead.
const PAPER = "#ffffff";
const INK = "#1a1523";
const ACCEPTED = "#2ebac6";
const HAIRLINE = "#e8e6f0";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          backgroundColor: PAPER,
          color: INK,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 32, fontWeight: 600, display: "flex" }}>Proposal Generator</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "8px 20px",
              borderRadius: 999,
              backgroundColor: "#e6f8fa",
              color: ACCEPTED,
              fontSize: 24,
              fontWeight: 600,
            }}
          >
            Signed
          </div>
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            maxWidth: 950,
            display: "flex",
          }}
        >
          Send a proposal your client can sign and pay on the spot.
        </div>

        <div style={{ display: "flex", borderTop: `1px solid ${HAIRLINE}`, paddingTop: 24 }}>
          <div style={{ fontSize: 24, color: "#6b7280", display: "flex" }}>
            From brief to signed and paid, in one link.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
