import { z } from "zod";

export const coverSettingsSchema = z.object({
  headline: z.string().min(1),
  subhead: z.string().optional(),
  background: z.discriminatedUnion("type", [
    z.object({ type: z.literal("color"), value: z.string() }),
    z.object({ type: z.literal("image"), url: z.string().url() }),
  ]),
  clientLogoUrl: z.string().url().optional(),
});

export type CoverSettings = z.infer<typeof coverSettingsSchema>;
