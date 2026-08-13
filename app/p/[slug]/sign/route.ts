import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { signRequestSchema } from "@/lib/validations/signature";
import { proposalContentSchema } from "@/lib/blocks/block";

const DEFAULT_CONSENT_TEXT = "By signing below, I agree to the terms outlined in this proposal.";

// Captures a simple electronic signature: signer name/email, a drawn or
// typed signature image, timestamp, IP, user agent, and a snapshot of
// the exact consent wording shown at signing time. This is an audit
// trail, not a legal determination -- whether it's SUFFICIENT for a
// binding e-signature depends on the signer's jurisdiction (e.g. ESIGN/
// UETA in the US, eIDAS in the EU) and the nature of what's being
// signed. Confirm legal sufficiency for your jurisdiction with a
// lawyer before relying on this for anything with real legal weight.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = signRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  const { data: proposal, error: fetchError } = await admin
    .from("proposals")
    .select("id, status, published_at, expires_at, content")
    .eq("slug", slug)
    .maybeSingle();

  if (fetchError) {
    console.error(`sign route: proposal lookup for "${slug}" failed:`, fetchError.message);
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

  // Consent text is derived from the proposal's own stored content, not
  // trusted from the client -- the audit trail has to record what was
  // actually configured, not whatever a tampered request claims was
  // shown on screen.
  const parsedContent = proposalContentSchema.safeParse(proposal.content);
  const signatureBlock = parsedContent.success
    ? parsedContent.data.find((b) => b.type === "signature")
    : undefined;
  const consentText =
    signatureBlock?.type === "signature" ? signatureBlock.settings.consentText : DEFAULT_CONSENT_TEXT;

  const base64 = parsed.data.signatureDataUrl.replace(/^data:image\/png;base64,/, "");
  const imageBuffer = Buffer.from(base64, "base64");
  // Deterministic path (not a random filename): a proposal can only
  // ever have one signature (enforced by the DB unique constraint), so
  // there's nothing to disambiguate and no orphaned files from retries.
  const imagePath = `${proposal.id}.png`;

  const { error: uploadError } = await admin.storage
    .from("signatures")
    .upload(imagePath, imageBuffer, { contentType: "image/png", upsert: true });

  if (uploadError) {
    console.error(`sign route: upload for "${slug}" failed:`, uploadError.message);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0]?.trim() : null;
  const userAgent = request.headers.get("user-agent");

  const { data: result, error: rpcError } = await admin.rpc("record_signature", {
    p_proposal_id: proposal.id,
    p_signer_name: parsed.data.signerName,
    p_signer_email: parsed.data.signerEmail,
    p_signature_image_path: imagePath,
    p_ip: ip,
    p_user_agent: userAgent,
    p_consent_text: consentText,
  });

  if (rpcError) {
    console.error(`sign route: record_signature for "${slug}" failed:`, rpcError.message);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }

  const row = result?.[0];
  return NextResponse.json({
    ok: true,
    alreadySigned: row?.already_signed ?? false,
    signedAt: row?.signed_at,
  });
}
