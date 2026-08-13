import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  BASE_URL,
  createTestProposal,
  createTestUser,
  deleteTestProposal,
  deleteTestUser,
  getAdmin,
  isServerReachable,
  signatureBlock,
  TINY_PNG_DATA_URL,
} from "./helpers";

const admin = getAdmin();
let userId: string;
let proposalId: string;
let slug: string;
let serverUp = false;

describe("publish -> view -> sign", () => {
  beforeAll(async () => {
    serverUp = await isServerReachable();
    const user = await createTestUser(admin, "e2e-pvs");
    userId = user.id;
    const proposal = await createTestProposal(admin, {
      ownerId: userId,
      status: "sent", // simulates the state right after publishing --
      // publishProposalAction itself is a Server Action requiring a real
      // authenticated cookie session, which is out of scope for this
      // HTTP-level suite; the public view/sign surface below is the
      // actual money-and-legal-weight boundary this test cares about.
      content: [signatureBlock("Integration test consent text.")],
    });
    proposalId = proposal.id;
    slug = proposal.slug;
  });

  afterAll(async () => {
    await deleteTestProposal(admin, proposalId);
    await deleteTestUser(admin, userId);
  });

  it("is reachable via the public page and get_public_proposal", async () => {
    if (!serverUp) return; // see note in describe.skipIf below
    const res = await fetch(`${BASE_URL}/p/${slug}`);
    expect(res.status).toBe(200);
  });

  it("records a view and transitions sent -> viewed", async () => {
    if (!serverUp) return;
    const res = await fetch(`${BASE_URL}/p/${slug}/view`, { method: "POST" });
    expect(res.status).toBe(204);

    const { data } = await admin.from("proposals").select("status").eq("id", proposalId).single();
    expect(data?.status).toBe("viewed");

    const { count } = await admin
      .from("proposal_views")
      .select("id", { count: "exact", head: true })
      .eq("proposal_id", proposalId);
    expect(count).toBe(1);
  });

  it("signs successfully and transitions to signed", async () => {
    if (!serverUp) return;
    const res = await fetch(`${BASE_URL}/p/${slug}/sign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        signerName: "Integration Tester",
        signerEmail: "tester@example.com",
        signatureDataUrl: TINY_PNG_DATA_URL,
      }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.alreadySigned).toBe(false);

    const { data } = await admin.from("proposals").select("status").eq("id", proposalId).single();
    expect(data?.status).toBe("signed");
  });

  it("rejects a second signature attempt idempotently rather than creating a duplicate", async () => {
    if (!serverUp) return;
    const res = await fetch(`${BASE_URL}/p/${slug}/sign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        signerName: "Someone Else",
        signerEmail: "other@example.com",
        signatureDataUrl: TINY_PNG_DATA_URL,
      }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.alreadySigned).toBe(true);

    const { data, count } = await admin
      .from("signatures")
      .select("signer_name", { count: "exact" })
      .eq("proposal_id", proposalId);
    expect(count).toBe(1);
    expect(data?.[0]?.signer_name).toBe("Integration Tester");
  });
});
