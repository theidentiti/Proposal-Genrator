"use client";

import type { Block } from "@/lib/blocks/block";
import { CoverBlock } from "./cover-block";
import { RichTextBlock } from "./richtext-block";
import { ImageBlock } from "./image-block";
import { VideoBlock } from "./video-block";
import { QuoteBlock } from "./quote-block";
import { PricingTableBlock } from "./pricing-table-block";
import { TestimonialBlock } from "./testimonial-block";
import { TeamBlock } from "./team-block";
import { TimelineBlock } from "./timeline-block";
import { FaqBlock } from "./faq-block";
import { DividerBlock } from "./divider-block";
import { SignatureBlock } from "./signature-block";
import { PaymentBlock } from "./payment-block";

// This is the client/server boundary for every block. The public page
// (Prompt 6) renders <BlockRenderer> from a Server Component with
// editable=false and no onChange -- React Server Components reject a
// plain function passed as a prop across that boundary (even an unused
// one), so the props crossing INTO this component must stay
// serializable. Once we're inside this "use client" subtree, the
// individual block components below are free to build normal closures
// (e.g. `(text) => onChange?.({ ...settings, text })`) since nothing
// past this point crosses a server/client boundary again.
export interface BlockRendererDispatchProps {
  block: Block;
  editable: boolean;
  onChange?: (settings: Block["settings"]) => void;
  brandColor?: string | null;
  /** Needed by pricing_table and payment blocks; harmless to always pass. */
  currency: string;
  totalAmountMinor: number;
  /** Needed by the signature block on the public page to know where to
   * submit and whether it's already signed; harmless to always pass. */
  slug?: string;
  proposalStatus?: string;
  signerName?: string | null;
  signedAt?: string | null;
}

/**
 * Single dispatch point mapping a block's `type` to its renderer. This
 * component (and everything under components/blocks/) is the shared
 * source of truth for how a block looks -- used by the editor canvas now
 * and, from Prompt 6 onward, the public page too.
 */
export function BlockRenderer({
  block,
  editable,
  onChange,
  brandColor,
  currency,
  totalAmountMinor,
  slug,
  proposalStatus,
  signerName,
  signedAt,
}: BlockRendererDispatchProps) {
  switch (block.type) {
    case "cover":
      return (
        <CoverBlock block={block} editable={editable} onChange={onChange} brandColor={brandColor} />
      );
    case "richtext":
      return <RichTextBlock block={block} editable={editable} onChange={onChange} />;
    case "image":
      return <ImageBlock block={block} editable={editable} onChange={onChange} />;
    case "video":
      return <VideoBlock block={block} editable={editable} onChange={onChange} />;
    case "quote":
      return <QuoteBlock block={block} editable={editable} onChange={onChange} />;
    case "pricing_table":
      return (
        <PricingTableBlock
          block={block}
          editable={editable}
          onChange={onChange}
          currency={currency}
        />
      );
    case "testimonial":
      return <TestimonialBlock block={block} editable={editable} onChange={onChange} />;
    case "team":
      return <TeamBlock block={block} editable={editable} onChange={onChange} />;
    case "timeline":
      return <TimelineBlock block={block} editable={editable} onChange={onChange} />;
    case "faq":
      return <FaqBlock block={block} editable={editable} onChange={onChange} />;
    case "divider":
      return <DividerBlock block={block} editable={editable} onChange={onChange} />;
    case "signature":
      return (
        <SignatureBlock
          block={block}
          editable={editable}
          onChange={onChange}
          slug={slug}
          proposalStatus={proposalStatus}
          signerName={signerName}
          signedAt={signedAt}
        />
      );
    case "payment":
      return (
        <PaymentBlock
          block={block}
          editable={editable}
          onChange={onChange}
          currency={currency}
          totalAmountMinor={totalAmountMinor}
          slug={slug}
          proposalStatus={proposalStatus}
        />
      );
  }
}
