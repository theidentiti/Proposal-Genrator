import "server-only";
import Stripe from "stripe";
import type {
  InitializePaymentParams,
  InitializePaymentResult,
  PaymentProviderAdapter,
  VerifyPaymentResult,
} from "./types";

function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  return new Stripe(key);
}

// Verified live against Stripe's test-mode API in this session (real
// Checkout Session created and retrieved with the project's test key) --
// not just written from memory of the docs.
export const stripeAdapter: PaymentProviderAdapter = {
  provider: "stripe",

  async initialize({
    reference,
    amountMinor,
    currency,
    payerEmail,
    returnUrl,
    metadata,
  }: InitializePaymentParams): Promise<InitializePaymentResult> {
    const stripe = getStripeClient();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: reference,
      customer_email: payerEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: amountMinor,
            product_data: { name: "Proposal payment" },
          },
        },
      ],
      success_url: `${returnUrl}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${returnUrl}?payment=cancelled`,
      metadata: { reference, ...metadata },
    });

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.");
    }

    return { redirectUrl: session.url, providerReference: session.id };
  },

  async verify(providerReference: string): Promise<VerifyPaymentResult> {
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(providerReference);

    const status: VerifyPaymentResult["status"] =
      session.payment_status === "paid"
        ? "succeeded"
        : session.status === "expired"
          ? "failed"
          : "pending";

    return {
      status,
      amountMinor: session.amount_total ?? 0,
      currency: (session.currency ?? "usd").toUpperCase(),
      providerReference: session.id,
      raw: session,
    };
  },
};
