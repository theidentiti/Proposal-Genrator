import { NextResponse, after, type NextRequest } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyPaymentSucceeded } from "@/lib/payments/notify-payment-result";

// Stripe webhook endpoint URL to configure in the Dashboard:
//   https://<your-domain>/api/webhooks/stripe
// The raw body is read via request.text(), not request.json() -- Stripe's
// signature is computed over the exact bytes sent, and re-serializing a
// parsed object would produce a different signature and always fail.
export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!signature || !webhookSecret || !stripeKey) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = new Stripe(stripeKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("stripe webhook: signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const admin = createAdminClient();

  async function recordResult(session: Stripe.Checkout.Session, status: "succeeded" | "failed") {
    const amountMinor = session.amount_total ?? 0;
    const currency = (session.currency ?? "usd").toUpperCase();

    const { data, error } = await admin.rpc("record_payment_result", {
      p_provider: "stripe",
      p_provider_reference: session.id,
      p_status: status,
      p_amount_minor: amountMinor,
      p_currency: currency,
      p_raw_payload: event as unknown as never,
    });
    if (error) {
      console.error(`stripe webhook: record_payment_result failed (${event.type}):`, error.message);
      return;
    }

    const row = data?.[0];
    if (status === "succeeded" && row && !row.already_processed && row.proposal_id) {
      const proposalId = row.proposal_id;
      after(() => notifyPaymentSucceeded(proposalId, amountMinor, currency));
    }
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === "paid") {
        await recordResult(session, "succeeded");
      }
      break;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const session = event.data.object as Stripe.Checkout.Session;
      await recordResult(session, "failed");
      break;
    }
    // Other event types aren't handled -- deliberately narrow rather than
    // guessing at what else might matter.
  }

  return NextResponse.json({ received: true });
}
