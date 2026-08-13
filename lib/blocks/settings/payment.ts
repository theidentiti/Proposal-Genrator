import { z } from "zod";

// The actual charge/checkout logic is built in Prompt 10 -- this only
// defines how the owner configures what the client is asked to pay.
// A discriminated union on `mode` (rather than one object with optional
// fields + .refine()) makes each mode's required field explicit and
// mutually exclusive at the type level.
export const paymentSettingsSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("full") }),
  z.object({
    mode: z.literal("percentage_deposit"),
    depositPercent: z.number().min(1).max(99),
  }),
  z.object({
    mode: z.literal("fixed_deposit"),
    depositAmountMinor: z.number().int().positive(),
  }),
]);

export type PaymentSettings = z.infer<typeof paymentSettingsSchema>;
