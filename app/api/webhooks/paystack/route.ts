import { NextResponse, after, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyPaymentSucceeded } from "@/lib/payments/notify-payment-result";

// Paystack webhook endpoint URL to configure in the Dashboard:
//   https://<your-domain>/api/webhooks/paystack
//
// Paystack has no separate webhook signing secret -- the x-paystack-
// signature header is HMAC-SHA512 of the raw request body, keyed with
// the same PAYSTACK_SECRET_KEY used for API calls. Confirmed against
// https://paystack.com/docs/payments/webhooks/ during this build
// session. The comparison uses timingSafeEqual to avoid a timing
// side-channel, same reasoning as any signature check.
export async function POST(request: NextRequest) {
  const signature = request.headers.get("x-paystack-signature");
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!signature || !secretKey) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });
  }

  const rawBody = await request.text();
  const expectedSignature = crypto.createHmac("sha512", secretKey).update(rawBody).digest("hex");

  const signatureBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  const signatureValid =
    signatureBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(signatureBuffer, expectedBuffer);

  if (!signatureValid) {
    console.error("paystack webhook: signature verification failed.");
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  let event: { event?: string; data?: Record<string, unknown> };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const admin = createAdminClient();

  // charge.success is the confirmed, documented event for a completed
  // payment. Other event types (e.g. a failed-charge equivalent) were
  // not independently confirmed against Paystack's docs in this session
  // -- deliberately not handled rather than guessed at.
  if (event.event === "charge.success" && event.data?.status === "success") {
    const amountMinor = Number(event.data.amount);
    const currency = String(event.data.currency ?? "NGN").toUpperCase();

    const { data, error } = await admin.rpc("record_payment_result", {
      p_provider: "paystack",
      p_provider_reference: String(event.data.reference),
      p_status: "succeeded",
      p_amount_minor: amountMinor,
      p_currency: currency,
      p_raw_payload: event as never,
    });
    if (error) {
      console.error("paystack webhook: record_payment_result failed:", error.message);
    } else {
      const row = data?.[0];
      if (row && !row.already_processed && row.proposal_id) {
        const proposalId = row.proposal_id;
        after(() => notifyPaymentSucceeded(proposalId, amountMinor, currency));
      }
    }
  }

  return NextResponse.json({ received: true });
}
