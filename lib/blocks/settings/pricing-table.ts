import { z } from "zod";

// Money is integer minor units, never a float (CLAUDE.md rule). No
// currency field here deliberately -- a pricing table always renders in
// its parent proposal's currency (proposals.currency), so the block
// doesn't carry a second, potentially divergent source of truth. The
// computation function in pricing.ts takes currency-independent minor
// units in and out; formatting for display happens elsewhere.
export const lineItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPriceMinor: z.number().int().nonnegative(),
  // Whether the client can toggle this item off before accepting. When
  // false, `includedByDefault` is effectively always true and not
  // client-editable.
  optional: z.boolean().default(false),
  includedByDefault: z.boolean().default(true),
});

export type LineItem = z.infer<typeof lineItemSchema>;

export const pricingTableSettingsSchema = z.object({
  lineItems: z.array(lineItemSchema),
  // Percent, e.g. 7.5 means 7.5%. Applied to the subtotal of included
  // items only.
  taxRatePercent: z.number().min(0).max(100).default(0),
});

export type PricingTableSettings = z.infer<typeof pricingTableSettingsSchema>;
