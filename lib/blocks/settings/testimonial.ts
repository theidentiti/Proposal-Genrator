import { z } from "zod";

export const testimonialSettingsSchema = z.object({
  quote: z.string().min(1),
  authorName: z.string().min(1),
  authorTitle: z.string().optional(),
  authorAvatarUrl: z.string().url().optional(),
  companyName: z.string().optional(),
  companyLogoUrl: z.string().url().optional(),
});

export type TestimonialSettings = z.infer<typeof testimonialSettingsSchema>;
