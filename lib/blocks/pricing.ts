import type { LineItem } from "./settings/pricing-table";
import type { Block } from "./block";

export interface ComputedLineItem {
  id: string;
  name: string;
  quantity: number;
  unitPriceMinor: number;
  optional: boolean;
  included: boolean;
  /** quantity * unitPriceMinor if included, otherwise 0. Always an
   * integer -- both operands are already integers, so no rounding
   * happens at the line level. */
  lineTotalMinor: number;
}

export interface PricingTotals {
  lineItems: ComputedLineItem[];
  /** Sum of included line items' lineTotalMinor. Integer. */
  subtotalMinor: number;
  /** round(subtotalMinor * taxRatePercent / 100), "round half away from
   * zero". Integer. */
  taxMinor: number;
  /** subtotalMinor + taxMinor. Integer. */
  totalMinor: number;
}

/**
 * The single source of truth for pricing-table totals. Used by both the
 * editor preview and the public page (Prompts 5 & 6) so the numbers a
 * proposal owner sees while editing and the numbers a client sees before
 * paying can never diverge -- there is no second implementation to drift
 * out of sync.
 *
 * `includedOverrides` represents the client's live toggle state for
 * optional items on the public page: a map of line item id -> included.
 * Any item absent from the map falls back to its authored
 * `includedByDefault`. Non-optional items are always included regardless
 * of what's in the map.
 *
 * Rounding: tax is computed once, on the subtotal of included items,
 * using "round half away from zero" (Math.round's behavior for positive
 * inputs). Money here is always non-negative, so this is equivalent to
 * standard commercial rounding. Rounding is applied only at the tax step
 * -- never per line item, since quantity * unitPriceMinor is already
 * exact.
 */
export function computePricingTotals(
  lineItems: LineItem[],
  taxRatePercent: number,
  includedOverrides?: Record<string, boolean>,
): PricingTotals {
  const computedLineItems: ComputedLineItem[] = lineItems.map((item) => {
    const included = item.optional
      ? (includedOverrides?.[item.id] ?? item.includedByDefault)
      : true;
    const lineTotalMinor = included ? item.quantity * item.unitPriceMinor : 0;

    return {
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      unitPriceMinor: item.unitPriceMinor,
      optional: item.optional,
      included,
      lineTotalMinor,
    };
  });

  const subtotalMinor = computedLineItems.reduce((sum, item) => sum + item.lineTotalMinor, 0);
  const taxMinor = Math.round(subtotalMinor * (taxRatePercent / 100));
  const totalMinor = subtotalMinor + taxMinor;

  return { lineItems: computedLineItems, subtotalMinor, taxMinor, totalMinor };
}

/**
 * Sums every pricing_table block's total (at authored defaults, no
 * client overrides) across a proposal's content. Used to keep
 * proposals.total_amount_minor -- the summary column the dashboard list
 * and payment flow read -- in sync with the actual block content,
 * instead of letting it drift into a second, hand-entered number.
 * Proposals with more than one pricing table (unusual, but not
 * forbidden by the schema) sum across all of them.
 */
export function computeProposalTotalMinor(blocks: Block[]): number {
  return blocks
    .filter((block): block is Extract<Block, { type: "pricing_table" }> => block.type === "pricing_table")
    .reduce(
      (sum, block) =>
        sum + computePricingTotals(block.settings.lineItems, block.settings.taxRatePercent).totalMinor,
      0,
    );
}
