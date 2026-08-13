import { z } from "zod";

export const payRequestSchema = z.object({
  payerEmail: z.string().trim().email("Enter a valid email address."),
});

export const verifyRequestSchema = z.object({
  providerReference: z.string().trim().min(1),
});
