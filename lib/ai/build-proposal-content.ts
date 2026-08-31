import { CURRENT_BLOCK_SCHEMA_VERSION, type Block } from "@/lib/blocks/block";
import { paragraphsToSafeHtml, type ProposalDraft } from "./generate-proposal-draft";

/**
 * Deterministically assembles a proposal's block content from the model's
 * copy plus the caller's literal price/currency. Fixed composition (cover,
 * scope, one pricing line item, signature, payment-in-full) rather than
 * letting the model choose blocks -- the money and the legal consent text
 * are never something the model gets to invent.
 */
export function buildProposalContent(draft: ProposalDraft, totalAmountMinor: number): Block[] {
  return [
    {
      id: crypto.randomUUID(),
      type: "cover",
      schemaVersion: CURRENT_BLOCK_SCHEMA_VERSION,
      settings: {
        headline: draft.headline,
        subhead: draft.subhead,
        background: { type: "color", value: "#111827" },
      },
    },
    {
      id: crypto.randomUUID(),
      type: "richtext",
      schemaVersion: CURRENT_BLOCK_SCHEMA_VERSION,
      settings: { html: paragraphsToSafeHtml(draft.scopeParagraphs) },
    },
    {
      id: crypto.randomUUID(),
      type: "pricing_table",
      schemaVersion: CURRENT_BLOCK_SCHEMA_VERSION,
      settings: {
        lineItems: [
          {
            id: crypto.randomUUID(),
            name: draft.lineItemName,
            description: draft.lineItemDescription,
            quantity: 1,
            unitPriceMinor: totalAmountMinor,
            optional: false,
            includedByDefault: true,
          },
        ],
        taxRatePercent: 0,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "signature",
      schemaVersion: CURRENT_BLOCK_SCHEMA_VERSION,
      settings: {
        consentText: "By signing below, I agree to the terms outlined in this proposal.",
      },
    },
    {
      id: crypto.randomUUID(),
      type: "payment",
      schemaVersion: CURRENT_BLOCK_SCHEMA_VERSION,
      settings: { mode: "full" },
    },
  ];
}
