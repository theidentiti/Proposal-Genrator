import type { PaymentProvider, PaymentStatus } from "@/types/supabase";

export interface InitializePaymentParams {
  /** Our own reference, generated and persisted as a pending payments
   * row BEFORE calling the provider -- see app/p/[slug]/pay/route.ts.
   * Passed to the provider so their side can be correlated back to
   * ours even before we store their own reference. */
  reference: string;
  amountMinor: number;
  currency: string;
  payerEmail: string;
  /** Where the payer lands after completing (or abandoning) checkout. */
  returnUrl: string;
  metadata?: Record<string, string>;
}

export interface InitializePaymentResult {
  /** URL to redirect the payer's browser to. */
  redirectUrl: string;
  /** The provider's own identifier for this payment attempt (Stripe:
   * Checkout Session id; Paystack: same as our reference, since
   * Paystack lets the caller supply it directly). This is what gets
   * stored as payments.provider_reference and what webhooks/verify
   * calls key off afterward. */
  providerReference: string;
}

export interface VerifyPaymentResult {
  status: PaymentStatus;
  amountMinor: number;
  currency: string;
  providerReference: string;
  raw: unknown;
}

export interface PaymentProviderAdapter {
  readonly provider: PaymentProvider;
  initialize(params: InitializePaymentParams): Promise<InitializePaymentResult>;
  verify(providerReference: string): Promise<VerifyPaymentResult>;
}
