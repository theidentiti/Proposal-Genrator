import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";

// Illustrative template previews -- generated from our own design system,
// not screenshots of real proposals or stock photography. Client/project
// names are placeholder examples (same convention as scripts/seed.mjs's
// demo data), not real customers.
const VARIANTS = {
  studio: {
    accent: "#7c3aed",
    label: "Brand Identity",
    project: "Brand refresh",
    client: "Nova Studio",
    total: "$4,200",
  },
  agency: {
    accent: "#2ebac6",
    label: "Website",
    project: "Site redesign",
    client: "Ridge & Co",
    total: "$8,900",
  },
  consulting: {
    accent: "#d97706",
    label: "Retainer",
    project: "Marketing retainer",
    client: "Arclight Media",
    total: "$2,500 / mo",
  },
  freelance: {
    accent: "#15803d",
    label: "Consulting",
    project: "Product launch",
    client: "Fernbank Partners",
    total: "$6,000",
  },
} satisfies Record<string, { accent: string; label: string; project: string; client: string; total: string }>;

export type TemplatePreviewVariant = keyof typeof VARIANTS;

export async function GET(_req: Request, { params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const data = VARIANTS[variant as TemplatePreviewVariant];
  if (!data) {
    return NextResponse.json({ error: "Unknown template variant" }, { status: 404 });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "28px",
            height: "45%",
            backgroundColor: data.accent,
            color: "#ffffff",
          }}
        >
          <div style={{ fontSize: 16, opacity: 0.85, display: "flex" }}>{data.label}</div>
          <div style={{ fontSize: 26, fontWeight: 600, marginTop: 6, display: "flex" }}>
            {data.project}
          </div>
          <div style={{ fontSize: 16, opacity: 0.85, marginTop: 4, display: "flex" }}>
            {data.client}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "24px", gap: 10 }}>
          <div style={{ display: "flex", width: "85%", height: 8, borderRadius: 4, backgroundColor: "#e8e6f0" }} />
          <div style={{ display: "flex", width: "60%", height: 8, borderRadius: 4, backgroundColor: "#e8e6f0" }} />
          <div style={{ display: "flex", width: "70%", height: 8, borderRadius: 4, backgroundColor: "#e8e6f0" }} />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "auto",
              paddingTop: 16,
              borderTop: "1px solid #e8e6f0",
            }}
          >
            <div style={{ fontSize: 14, color: "#6b7280", display: "flex" }}>Total</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: "#1a1523", display: "flex" }}>
              {data.total}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 400, height: 520 },
  );
}
