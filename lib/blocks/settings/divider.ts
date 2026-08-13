import { z } from "zod";

export const dividerSettingsSchema = z.object({
  style: z.enum(["line", "space"]).default("line"),
});

export type DividerSettings = z.infer<typeof dividerSettingsSchema>;
