import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";

export const alt = "Proposal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_public_proposal", { p_slug: slug });
  const proposal = data?.[0];

  const title = proposal?.title ?? "Proposal";
  const clientName = proposal?.client_name;
  const brandColor = proposal?.brand_color ?? "#111827";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: brandColor,
          color: "white",
        }}
      >
        {clientName && (
          <div style={{ fontSize: 28, opacity: 0.8, marginBottom: 16, display: "flex" }}>
            Prepared for {clientName}
          </div>
        )}
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.15, display: "flex" }}>
          {title}
        </div>
      </div>
    ),
    { ...size },
  );
}
