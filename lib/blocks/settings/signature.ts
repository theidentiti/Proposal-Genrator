import { z } from "zod";

// Marks where the signature capture UI renders on the public page. The
// actual capture flow (canvas pad, consent snapshot, audit trail) is
// built in Prompt 9 -- this only needs to carry the consent copy the
// signer will see, since Prompt 9's signatures.consent_text column stores
// a snapshot of exactly this string at signing time.
export const signatureSettingsSchema = z.object({
  consentText: z
    .string()
    .min(1)
    .default("By signing below, I agree to the terms outlined in this proposal."),
});

export type SignatureSettings = z.infer<typeof signatureSettingsSchema>;
