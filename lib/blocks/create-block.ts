import type { Block, BlockType } from "./block";
import { CURRENT_BLOCK_SCHEMA_VERSION } from "./block";

/** Sensible starter content for a freshly inserted block of each type. */
function defaultSettings(type: BlockType): Block["settings"] {
  switch (type) {
    case "cover":
      return { headline: "New proposal", background: { type: "color", value: "#111827" } };
    case "richtext":
      return { html: "" };
    case "image":
      return { url: "", alt: "" };
    case "video":
      return { url: "" };
    case "quote":
      return { text: "" };
    case "pricing_table":
      return { lineItems: [], taxRatePercent: 0 };
    case "testimonial":
      return { quote: "", authorName: "" };
    case "team":
      return { members: [] };
    case "timeline":
      return { milestones: [] };
    case "faq":
      return { items: [] };
    case "divider":
      return { style: "line" };
    case "signature":
      return { consentText: "By signing below, I agree to the terms outlined in this proposal." };
    case "payment":
      return { mode: "full" };
  }
}

export function createBlock(type: BlockType): Block {
  return {
    id: crypto.randomUUID(),
    type,
    schemaVersion: CURRENT_BLOCK_SCHEMA_VERSION,
    settings: defaultSettings(type),
  } as Block;
}

export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  cover: "Cover",
  richtext: "Text",
  image: "Image",
  video: "Video",
  quote: "Quote",
  pricing_table: "Pricing table",
  testimonial: "Testimonial",
  team: "Team",
  timeline: "Timeline",
  faq: "FAQ",
  divider: "Divider",
  signature: "Signature",
  payment: "Payment",
};

export const ALL_BLOCK_TYPES = Object.keys(BLOCK_TYPE_LABELS) as BlockType[];
