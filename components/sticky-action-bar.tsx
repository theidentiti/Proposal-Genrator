"use client";

import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";

interface StickyActionBarProps {
  totalAmountMinor: number;
  currency: string;
  hasSignatureBlock: boolean;
  hasPaymentBlock: boolean;
  paymentRequired: boolean;
}

// The actual accept/sign/pay flow is built in Prompts 9 and 10 -- this
// is scaffolding: it shows the amount and scrolls to the relevant block
// so the bar has something real to do in the meantime, rather than a
// dead button.
export function StickyActionBar({
  totalAmountMinor,
  currency,
  hasSignatureBlock,
  hasPaymentBlock,
  paymentRequired,
}: StickyActionBarProps) {
  if (!hasSignatureBlock && !hasPaymentBlock) return null;

  const ctaLabel =
    hasPaymentBlock && paymentRequired && totalAmountMinor > 0
      ? "Review, sign & pay"
      : "Review & sign";

  function scrollToAction() {
    const target = document.getElementById(hasSignatureBlock ? "sign" : "pay");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="sticky bottom-0 z-30 border-t bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
        {totalAmountMinor > 0 ? (
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-lg font-semibold">{formatMoney(totalAmountMinor, currency)}</p>
          </div>
        ) : (
          <div />
        )}
        <Button type="button" size="lg" onClick={scrollToAction} className="flex-1 sm:flex-none">
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
}
