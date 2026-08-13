import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateAndStoreProposalPdf, getSignedProposalPdfUrl } from "@/lib/pdf/proposal-pdf-storage";

// "On signature and on request" (Prompt 11): the sign route generates a
// PDF immediately after a successful signature, capturing that moment.
// This route is the "on request" path (the Download PDF button).
//
// Once a proposal is signed, this deliberately does NOT regenerate --
// it returns the PDF captured at signing time, even if the owner edits
// the proposal's content afterward. Regenerating on every request would
// silently replace that snapshot (the storage path is stable) and
// undermine exactly the "what was agreed and when" record this whole
// feature exists for. Before signing, there's nothing to preserve yet,
// so this generates a fresh preview on every request.
//
// KNOWN GAP, not fixed in this pass: nothing currently stops the owner
// from editing a proposal's content after it's been signed (the editor
// has no signed-state lock). This route protects the PDF snapshot
// itself, but the underlying proposals.content could still drift from
// what was actually signed. Worth closing in the editor, not here.
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const admin = createAdminClient();

  const { data: proposal, error } = await admin
    .from("proposals")
    .select("id, status, published_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !proposal || !proposal.published_at) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const isSigned = proposal.status === "signed" || proposal.status === "paid";

  if (isSigned) {
    const existingUrl = await getSignedProposalPdfUrl(proposal.id);
    if (existingUrl) {
      return NextResponse.redirect(existingUrl);
    }
    // Signed but no PDF exists yet (e.g. the at-signing generation
    // failed) -- fall through and generate one now, best-effort.
  }

  const ok = await generateAndStoreProposalPdf(proposal.id, slug);
  if (!ok) {
    return NextResponse.json({ error: "Couldn't generate the PDF. Please try again." }, { status: 500 });
  }

  const signedUrl = await getSignedProposalPdfUrl(proposal.id);
  if (!signedUrl) {
    return NextResponse.json({ error: "Couldn't generate the PDF. Please try again." }, { status: 500 });
  }

  return NextResponse.redirect(signedUrl);
}
