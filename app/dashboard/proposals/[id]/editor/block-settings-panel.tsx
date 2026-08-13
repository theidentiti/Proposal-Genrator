import type { Block } from "@/lib/blocks/block";
import { CoverSettings } from "./settings/cover-settings";
import { ImageSettings } from "./settings/image-settings";
import { VideoSettings } from "./settings/video-settings";
import { PricingTableSettings } from "./settings/pricing-table-settings";
import { TestimonialSettings } from "./settings/testimonial-settings";
import { TeamSettings } from "./settings/team-settings";
import { DividerSettings } from "./settings/divider-settings";
import { PaymentSettings } from "./settings/payment-settings";

interface BlockSettingsPanelProps {
  block: Block | null;
  onChange: (settings: Block["settings"]) => void;
  currency: string;
}

const NO_SETTINGS_TYPES = new Set(["richtext", "quote", "timeline", "faq", "signature"]);

export function BlockSettingsPanel({ block, onChange, currency }: BlockSettingsPanelProps) {
  if (!block) {
    return (
      <p className="text-sm text-muted-foreground">
        Select a block on the canvas to edit its settings.
      </p>
    );
  }

  if (NO_SETTINGS_TYPES.has(block.type)) {
    return (
      <p className="text-sm text-muted-foreground">
        This block&apos;s content is edited directly on the canvas.
      </p>
    );
  }

  switch (block.type) {
    case "cover":
      return <CoverSettings block={block} onChange={onChange} />;
    case "image":
      return <ImageSettings block={block} onChange={onChange} />;
    case "video":
      return <VideoSettings block={block} onChange={onChange} />;
    case "pricing_table":
      return <PricingTableSettings block={block} onChange={onChange} currency={currency} />;
    case "testimonial":
      return <TestimonialSettings block={block} onChange={onChange} />;
    case "team":
      return <TeamSettings block={block} onChange={onChange} />;
    case "divider":
      return <DividerSettings block={block} onChange={onChange} />;
    case "payment":
      return <PaymentSettings block={block} onChange={onChange} />;
    default:
      return null;
  }
}
