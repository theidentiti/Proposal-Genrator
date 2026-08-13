import type { PaymentSettings } from "./settings/payment";

/**
 * The single source of truth for "how much does the client actually
 * owe", given a payment block's mode and the proposal's total. Used by
 * both the payment block's display (components/blocks/payment-block.tsx)
 * and the checkout-initiation route (app/p/[slug]/pay/route.ts), so the
 * amount a client sees before paying and the amount actually charged
 * can never diverge -- same principle as the pricing table's shared
 * computation function.
 */
export function computePaymentAmountMinor(
  settings: PaymentSettings,
  totalAmountMinor: number,
): number {
  switch (settings.mode) {
    case "full":
      return totalAmountMinor;
    case "percentage_deposit":
      return Math.round((totalAmountMinor * settings.depositPercent) / 100);
    case "fixed_deposit":
      return Math.min(settings.depositAmountMinor, totalAmountMinor);
  }
}
