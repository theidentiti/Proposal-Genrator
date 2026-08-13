import { z } from "zod";

export const imageSettingsSchema = z.object({
  url: z.string().url(),
  alt: z.string().default(""),
  caption: z.string().optional(),
});

export type ImageSettings = z.infer<typeof imageSettingsSchema>;
