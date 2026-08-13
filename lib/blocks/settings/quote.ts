import { z } from "zod";

// A stylized pull-quote (e.g. a mission statement or a compelling
// one-liner) -- distinct from `testimonial`, which specifically carries
// client attribution, a title/company, and an optional avatar.
export const quoteSettingsSchema = z.object({
  text: z.string().min(1),
  attribution: z.string().optional(),
});

export type QuoteSettings = z.infer<typeof quoteSettingsSchema>;
