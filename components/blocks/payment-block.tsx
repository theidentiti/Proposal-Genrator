"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatMoney } from "@/lib/format";
import { computePaymentAmountMinor } from "@/lib/blocks/payment-amount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BlockRendererProps } from "./types";

interface PaymentBlockProps extends BlockRendererProps<"payment"> {
  currency: string;
  totalAmountMinor: number;
  slug?: string;
  proposalStatus?: string;
}

export function PaymentBlock({
  block,
  currency,
  totalAmountMinor,
  slug,
  proposalStatus,
}: PaymentBlockProps) {
  const { settings } = block;
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // session_id (Stripe) / reference or trxref (Paystack) show up as
  // query params when the payer lands back here from checkout -- their
  // presence is known synchronously during render, so the initial
  // "verifying" state can be derived up front instead of being set
  // inside the effect (which would cause an extra render pass).
  const returnProviderReference =
    searchParams.get("session_id") ?? searchParams.get("reference") ?? searchParams.get("trxref");
  const [verifying, setVerifying] = useState(() => Boolean(returnProviderReference));
  const verifyStarted = useRef(false);

  const amountMinor = computePaymentAmountMinor(settings, totalAmountMinor);

  const label =
    settings.mode === "full"
      ? "Full amount due"
      : settings.mode === "percentage_deposit"
        ? `Deposit due (${settings.depositPercent}%)`
        : "Deposit due";

  // Verify-on-return fallback: ask the server to check the provider
  // directly rather than waiting for the webhook to land.
  useEffect(() => {
    if (!slug || !returnProviderReference || verifyStarted.current) return;
    verifyStarted.current = true;

    fetch(`/p/${slug}/pay/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerReference: returnProviderReference }),
    })
      .catch(() => {})
      .finally(() => {
        setVerifying(false);
        router.refresh();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, returnProviderReference]);

  async function handlePay() {
    if (!slug) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/p/${slug}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payerEmail: email }),
      });
      const data = await res.json();
      if (!res.ok || !data.redirectUrl) {
        setError(data.error ?? "Couldn't start checkout. Please try again.");
        setSubmitting(false);
        return;
      }
      window.location.href = data.redirectUrl;
    } catch {
      setError("Couldn't start checkout. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  if (proposalStatus === "paid") {
    return (
      <div id="pay" className="mx-auto max-w-2xl scroll-mt-20 px-4 py-10 sm:px-8">
        <div className="rounded-md border bg-muted/20 p-6 text-center">
          <p className="font-medium">Payment received</p>
          <p className="mt-1 text-2xl font-semibold">{formatMoney(amountMinor, currency)}</p>
        </div>
      </div>
    );
  }

  const returnStatus = searchParams.get("payment");

  return (
    <div id="pay" className="mx-auto max-w-2xl scroll-mt-20 px-4 py-10 sm:px-8">
      <div className="rounded-md border border-dashed p-6 text-center">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-3xl font-semibold">{formatMoney(amountMinor, currency)}</p>

        {verifying && (
          <p className="mt-3 text-sm text-muted-foreground" role="status">
            Confirming your payment…
          </p>
        )}
        {!verifying && returnStatus === "cancelled" && (
          <p className="mt-3 text-sm text-muted-foreground" role="status">
            Checkout was cancelled. You can try again below.
          </p>
        )}

        {slug && !verifying ? (
          <div className="mt-4 space-y-3 text-left">
            <div className="space-y-2">
              <Label htmlFor="payer-email">Email for receipt</Label>
              <Input
                id="payer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <Button
              type="button"
              className="w-full"
              onClick={handlePay}
              disabled={submitting || !email.trim()}
            >
              {submitting ? "Redirecting…" : "Pay now"}
            </Button>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
        ) : (
          !slug && (
            <p className="mt-4 text-xs text-muted-foreground">
              Checkout is available once this proposal is published.
            </p>
          )
        )}
      </div>
    </div>
  );
}
