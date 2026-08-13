import { z } from "zod";

export const faqItemSchema = z.object({
  id: z.string().uuid(),
  question: z.string().min(1),
  answer: z.string().min(1),
});

export type FaqItem = z.infer<typeof faqItemSchema>;

export const faqSettingsSchema = z.object({
  heading: z.string().optional(),
  items: z.array(faqItemSchema),
});

export type FaqSettings = z.infer<typeof faqSettingsSchema>;
