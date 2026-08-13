import { z } from "zod";

// Stored as sanitized HTML rather than a specific editor's document model
// (e.g. ProseMirror/TipTap JSON) -- the editor's rich-text library hasn't
// been chosen yet (that happens in Prompt 5), and HTML renders identically
// in the editor preview and the public page without depending on that
// choice. Sanitization itself is enforced where this is written, not by
// this schema -- flag this as something to revisit once Prompt 5 picks a
// specific editor library, in case its native format is a better fit.
export const richTextSettingsSchema = z.object({
  html: z.string(),
});

export type RichTextSettings = z.infer<typeof richTextSettingsSchema>;
