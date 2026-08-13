import "server-only";
import type {
  InitializePaymentParams,
  InitializePaymentResult,
  PaymentProviderAdapter,
  VerifyPaymentResult,
} from "./types";

const PAYSTACK_API_BASE = "https://api.paystack.co";

// Field names and response shape confirmed against Paystack's own docs
// (paystack.com/docs/api/transaction, paystack.com/docs/payments/webhooks)
// during this build session -- not from memory alone. NOT independently
// verified with a real live call, though: no Paystack credentials were
// available in this environment, unlike the Stripe adapter, which was
// tested against a real test-mode API call. Confirm the flow works with
// a real Paystack test key before relying on it.
export const paystackAdapter: PaymentProviderAdapter = {
  provider: "paystack",

  async initialize({
    reference,
    amountMinor,
    currency,
    payerEmail,
    returnUrl,
    metadata,
  }: InitializePaymentParams): Promise<InitializePaymentResult> {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) throw new Error("PAYSTACK_SECRET_KEY is not set.");

    const res = await fetch(`${PAYSTACK_API_BASE}/transaction/initialize`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: payerEmail,
        amount: amountMinor, // Paystack's `amount` is already minor units (kobo).
        currency,
        reference,
        callback_url: `${returnUrl}?payment=return`,
        metadata,
      }),
    });

    const body = await res.json();
    if (!res.ok || !body.status) {
      throw new Error(body.message ?? "Paystack failed to initialize the transaction.");
    }

    return {
      redirectUrl: body.data.authorization_url,
      providerReference: body.data.reference,
    };
  },

  async verify(providerReference: string): Promise<VerifyPaymentResult> {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) throw new Error("PAYSTACK_SECRET_KEY is not set.");

    const res = await fetch(
      `${PAYSTACK_API_BASE}/transaction/verify/${encodeURIComponent(providerReference)}`,
      { headers: { Authorization: `Bearer ${secretKey}` } },
    );
    const body = await res.json();
    if (!res.ok || !body.status) {
      throw new Error(body.message ?? "Paystack failed to verify the transaction.");
    }

    const data = body.data;
    const status: VerifyPaymentResult["status"] =
      data.status === "success" ? "succeeded" : data.status === "abandoned" ? "pending" : "failed";

    return {
      status,
      amountMinor: data.amount,
      currency: (data.currency ?? "NGN").toUpperCase(),
      providerReference: data.reference,
      raw: data,
    };
  },
};
