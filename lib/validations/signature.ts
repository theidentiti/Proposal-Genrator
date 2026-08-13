import { z } from "zod";

export const signRequestSchema = z.object({
  signerName: z.string().trim().min(1, "Name is required.").max(200),
  signerEmail: z.string().trim().email("Enter a valid email address."),
  signatureDataUrl: z
    .string()
    .startsWith("data:image/png;base64,", "Signature image must be a PNG data URL."),
});
