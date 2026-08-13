import { NextResponse, after, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyRequestSchema } from "@/lib/validations/payment";
import { getAdapter } from "@/lib/payments/get-adapter";
import { notifyPaymentSucceeded } from "@/lib/payments/notify-payment-result";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const RATE_LIMIT = 10;
const RATE_LIMIT_WINDOW_SECONDS = 600;

// Verify-on-return fallback (Prompt 10): the payer can land back on the
// proposal page before the webhook has been delivered and processed.
// Rather than show a false "pending" state, ask the provider directly
// and apply the same idempotent result-recording the webhooks use --
// whichever of the two (this route or the webhook) arrives first wins,
// and the second is a safe no-op (see record_payment_result's row lock).
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const ipForLimit = getClientIp(request);
  const limitResult = rateLimit(`pay-verify:${ipForLimit}`, RATE_LIMIT, RATE_LIMIT_WINDOW_SECONDS);
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limitResult.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = verifyRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input." }, { status: 400 });
  }

  const admin = createAdminClient();

  const { data: proposal } = await admin
    .from("proposals")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (!proposal) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const { data: payment, error: paymentError } = await admin
    .from("payments")
    .select("provider, provider_reference")
    .eq("proposal_id", proposal.id)
    .eq("provider_reference", parsed.data.providerReference)
    .maybeSingle();

  if (paymentError) {
    console.error(`pay verify: lookup for "${slug}" failed:`, paymentError.message);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
  if (!payment || !payment.provider_reference) {
    return NextResponse.json({ error: "Payment not found." }, { status: 404 });
  }

  try {
    const adapter = getAdapter(payment.provider);
    const result = await adapter.verify(payment.provider_reference);

    const { data, error: rpcError } = await admin.rpc("record_payment_result", {
      p_provider: payment.provider,
      p_provider_reference: result.providerReference,
      p_status: result.status,
      p_amount_minor: result.amountMinor,
      p_currency: result.currency,
      p_raw_payload: result.raw as never,
    });
    if (rpcError) {
      console.error(`pay verify: record_payment_result for "${slug}" failed:`, rpcError.message);
      return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
    }

    const row = data?.[0];
    if (result.status === "succeeded" && row && !row.already_processed && row.proposal_id) {
      const proposalId = row.proposal_id;
      const amountMinor = result.amountMinor;
      const currency = result.currency;
      after(() => notifyPaymentSucceeded(proposalId, amountMinor, currency));
    }

    return NextResponse.json({ ok: true, status: result.status });
  } catch (err) {
    console.error(`pay verify: ${payment.provider} verify for "${slug}" failed:`, err);
    return NextResponse.json({ error: "Couldn't verify payment." }, { status: 502 });
  }
}
