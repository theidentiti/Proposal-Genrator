import type { PaymentProvider } from "@/types/supabase";

/**
 * Single place that decides which provider handles which currency.
 * Everything else (the checkout route, webhooks, the adapters
 * themselves) reads this instead of hardcoding the NGN-vs-everything-
 * else split, so changing the mapping later doesn't touch business
 * logic anywhere else.
 */
export const CURRENCY_PROVIDER_MAP: Record<string, PaymentProvider> = {
  NGN: "paystack",
};

export const DEFAULT_PROVIDER: PaymentProvider = "stripe";

export function getProviderForCurrency(currency: string): PaymentProvider {
  return CURRENCY_PROVIDER_MAP[currency.toUpperCase()] ?? DEFAULT_PROVIDER;
}
