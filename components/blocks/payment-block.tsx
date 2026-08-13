import { formatMoney } from "@/lib/format";
import type { BlockRendererProps } from "./types";

interface PaymentBlockProps extends BlockRendererProps<"payment"> {
  currency: string;
  totalAmountMinor: number;
}

// Placeholder render only -- the actual checkout flow (Paystack/Stripe)
// is built in Prompt 10. This shows the amount the client would be asked
// to pay, computed from the proposal total and this block's deposit
// settings, so the owner can confirm it reads correctly before that
// checkout logic exists.
export function PaymentBlock({ block, currency, totalAmountMinor }: PaymentBlockProps) {
  const { settings } = block;

  const amountMinor =
    settings.mode === "full"
      ? totalAmountMinor
      : settings.mode === "percentage_deposit"
        ? Math.round((totalAmountMinor * settings.depositPercent) / 100)
        : Math.min(settings.depositAmountMinor, totalAmountMinor);

  const label =
    settings.mode === "full"
      ? "Full amount due"
      : settings.mode === "percentage_deposit"
        ? `Deposit due (${settings.depositPercent}%)`
        : "Deposit due";

  return (
    <div id="pay" className="mx-auto max-w-2xl scroll-mt-20 px-4 py-10 sm:px-8">
      <div className="rounded-md border border-dashed p-6 text-center">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-3xl font-semibold">{formatMoney(amountMinor, currency)}</p>
        <p className="mt-4 text-xs text-muted-foreground">
          Checkout arrives in a later build session.
        </p>
      </div>
    </div>
  );
}
