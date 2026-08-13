import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { payRequestSchema } from "@/lib/validations/payment";
import { proposalContentSchema } from "@/lib/blocks/block";
import { computePaymentAmountMinor } from "@/lib/blocks/payment-amount";
import { getProviderForCurrency } from "@/lib/payments/provider-map";
import { getAdapter } from "@/lib/payments/get-adapter";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const RATE_LIMIT = 5;
const RATE_LIMIT_WINDOW_SECONDS = 600;

// Initializes a checkout session. Always server-side, per Prompt 10 --
// never in the browser, and never trusting a client-supplied amount:
// the amount charged is recomputed here from the proposal's own stored
// content via the same shared function the payment block displays with,
// so what the client saw and what they're charged can't diverge.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const ipForLimit = getClientIp(request);
  const limitResult = rateLimit(`pay:${ipForLimit}`, RATE_LIMIT, RATE_LIMIT_WINDOW_SECONDS);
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

  const parsed = payRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  const { data: proposal, error: fetchError } = await admin
    .from("proposals")
    .select("id, status, published_at, expires_at, content, currency, total_amount_minor")
    .eq("slug", slug)
    .maybeSingle();

  if (fetchError) {
    console.error(`pay route: proposal lookup for "${slug}" failed:`, fetchError.message);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
  if (!proposal || !proposal.published_at || ["draft", "archived"].includes(proposal.status)) {
    return NextResponse.json({ error: "This proposal isn't available." }, { status: 404 });
  }
  if (proposal.status === "declined") {
    return NextResponse.json({ error: "This proposal was declined." }, { status: 409 });
  }
  if (
    proposal.status === "expired" ||
    (proposal.expires_at && new Date(proposal.expires_at) <= new Date())
  ) {
    return NextResponse.json({ error: "This proposal has expired." }, { status: 410 });
  }
  if (proposal.status === "paid") {
    return NextResponse.json({ error: "This proposal has already been paid." }, { status: 409 });
  }

  const parsedContent = proposalContentSchema.safeParse(proposal.content);
  const paymentBlock = parsedContent.success
    ? parsedContent.data.find((b) => b.type === "payment")
    : undefined;
  if (!paymentBlock || paymentBlock.type !== "payment") {
    return NextResponse.json({ error: "This proposal has no payment configured." }, { status: 400 });
  }

  const amountMinor = computePaymentAmountMinor(paymentBlock.settings, proposal.total_amount_minor);
  if (amountMinor <= 0) {
    return NextResponse.json({ error: "Nothing to charge." }, { status: 400 });
  }

  const provider = getProviderForCurrency(proposal.currency);
  const reference = crypto.randomUUID();

  const { error: insertError } = await admin.from("payments").insert({
    proposal_id: proposal.id,
    provider,
    provider_reference: reference,
    amount_minor: amountMinor,
    currency: proposal.currency,
    status: "pending",
  });
  if (insertError) {
    console.error(`pay route: pending payment insert for "${slug}" failed:`, insertError.message);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const returnUrl = `${siteUrl}/p/${slug}`;

  try {
    const adapter = getAdapter(provider);
    const result = await adapter.initialize({
      reference,
      amountMinor,
      currency: proposal.currency,
      payerEmail: parsed.data.payerEmail,
      returnUrl,
      metadata: { proposal_id: proposal.id, slug },
    });

    // Stripe's own reference (the Checkout Session id) differs from the
    // one we generated; Paystack's matches it exactly since we supplied
    // it directly. Either way, provider_reference is updated to
    // whatever value webhooks/verify calls will actually key off.
    if (result.providerReference !== reference) {
      const { error: updateError } = await admin
        .from("payments")
        .update({ provider_reference: result.providerReference })
        .eq("provider", provider)
        .eq("provider_reference", reference);
      if (updateError) {
        console.error(`pay route: provider_reference update for "${slug}" failed:`, updateError.message);
      }
    }

    return NextResponse.json({ redirectUrl: result.redirectUrl });
  } catch (err) {
    console.error(`pay route: ${provider} initialize for "${slug}" failed:`, err);
    await admin
      .from("payments")
      .update({ status: "failed" })
      .eq("provider", provider)
      .eq("provider_reference", reference);
    return NextResponse.json({ error: "Couldn't start checkout. Please try again." }, { status: 502 });
  }
}
