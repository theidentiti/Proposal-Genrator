import { afterAll, beforeAll, describe, expect, it } from "vitest";
import Stripe from "stripe";
import {
  BASE_URL,
  createTestProposal,
  createTestUser,
  deleteTestProposal,
  deleteTestUser,
  getAdmin,
  isServerReachable,
  paymentBlock,
} from "./helpers";

const admin = getAdmin();
let userId: string;
let proposalId: string;
let slug: string;
let serverUp = false;
const webhookSecretConfigured = Boolean(process.env.STRIPE_WEBHOOK_SECRET);

describe("sign then pay on Stripe", () => {
  beforeAll(async () => {
    serverUp = await isServerReachable();
    const user = await createTestUser(admin, "e2e-pay-stripe");
    userId = user.id;
    const proposal = await createTestProposal(admin, {
      ownerId: userId,
      status: "signed", // "sign then pay" -- signing itself is covered
      // by publish-view-sign.test.ts; this suite starts from an
      // already-signed proposal to isolate the payment flow.
      content: [paymentBlock("full")],
      currency: "USD",
      totalAmountMinor: 5000,
    });
    proposalId = proposal.id;
    slug = proposal.slug;
  });

  afterAll(async () => {
    await deleteTestProposal(admin, proposalId);
    await deleteTestUser(admin, userId);
  });

  it("initializes a real Stripe Checkout Session server-side and stores a pending payment", async () => {
    if (!serverUp) return;
    const res = await fetch(`${BASE_URL}/p/${slug}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payerEmail: "payer@example.com" }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.redirectUrl).toMatch(/^https:\/\/checkout\.stripe\.com\//);

    const { data } = await admin
      .from("payments")
      .select("status, amount_minor, currency, provider, provider_reference")
      .eq("proposal_id", proposalId)
      .single();
    expect(data?.status).toBe("pending");
    expect(data?.amount_minor).toBe(5000);
    expect(data?.provider).toBe("stripe");
    expect(data?.provider_reference).toMatch(/^cs_test_/);
  });

  it.skipIf(!webhookSecretConfigured)(
    "processes a validly-signed webhook and cannot be double-processed by a replay",
    async () => {
      if (!serverUp) return;
      const { data: payment } = await admin
        .from("payments")
        .select("provider_reference")
        .eq("proposal_id", proposalId)
        .single();
      const sessionId = payment!.provider_reference!;

      const payload = JSON.stringify({
        id: "evt_test_integration",
        object: "event",
        type: "checkout.session.completed",
        data: {
          object: {
            id: sessionId,
            object: "checkout_session",
            payment_status: "paid",
            amount_total: 5000,
            currency: "usd",
            status: "complete",
          },
        },
      });
      const signature = Stripe.webhooks.generateTestHeaderString({
        payload,
        secret: process.env.STRIPE_WEBHOOK_SECRET!,
      });

      const first = await fetch(`${BASE_URL}/api/webhooks/stripe`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "stripe-signature": signature },
        body: payload,
      });
      expect(first.status).toBe(200);

      const { data: afterFirst } = await admin
        .from("proposals")
        .select("status")
        .eq("id", proposalId)
        .single();
      expect(afterFirst?.status).toBe("paid");

      // Replay the identical webhook -- must not double-process.
      const replay = await fetch(`${BASE_URL}/api/webhooks/stripe`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "stripe-signature": signature },
        body: payload,
      });
      expect(replay.status).toBe(200);

      const { count } = await admin
        .from("payments")
        .select("id", { count: "exact", head: true })
        .eq("proposal_id", proposalId);
      expect(count).toBe(1);
    },
  );

  it("rejects a webhook with an invalid signature", async () => {
    if (!serverUp) return;
    const res = await fetch(`${BASE_URL}/api/webhooks/stripe`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "stripe-signature": "t=1,v1=invalid" },
      body: JSON.stringify({ type: "checkout.session.completed" }),
    });
    expect(res.status).toBe(400);
  });
});
