import { z } from "zod";

// Provider-agnostic: a URL (YouTube/Vimeo/etc). Which providers get
// special embed handling (vs. a generic iframe/link) is a rendering
// concern for Prompt 5/6, not something this schema needs to encode.
export const videoSettingsSchema = z.object({
  url: z.string().url(),
  caption: z.string().optional(),
});

export type VideoSettings = z.infer<typeof videoSettingsSchema>;
