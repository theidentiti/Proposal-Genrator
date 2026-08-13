import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { proposalContentSchema, type Block } from "@/lib/blocks/block";

export interface ProposalPrintData {
  proposal: {
    id: string;
    title: string;
    client_name: string | null;
    currency: string;
    total_amount_minor: number;
    brand_color: string | null;
    logo_url: string | null;
    status: string;
  };
  blocks: Block[];
  signature: { signerName: string; signedAt: string; imageUrl: string | null } | null;
}

/**
 * Server-only data fetch for the print route and PDF generator. Uses the
 * service role (needs cross-cutting access: the signature image's signed
 * URL, which get_public_proposal() deliberately never exposes) --
 * because of that, this function has to re-apply get_public_proposal()'s
 * own visibility filter by hand (published, not draft/archived, not
 * expired). Getting that filter out of sync with the DB function would
 * quietly turn this into a way to read draft proposals.
 */
export async function getProposalForPrint(slug: string): Promise<ProposalPrintData | null> {
  const admin = createAdminClient();

  const { data: proposal, error } = await admin
    .from("proposals")
    .select(
      "id, title, client_name, content, currency, total_amount_minor, status, expires_at, published_at, brand_color, logo_url",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error(`getProposalForPrint("${slug}") failed:`, error.message);
    return null;
  }
  if (!proposal || !proposal.published_at || ["draft", "archived"].includes(proposal.status)) {
    return null;
  }
  if (
    proposal.status === "expired" ||
    (proposal.expires_at && new Date(proposal.expires_at) <= new Date())
  ) {
    return null;
  }

  const parsedContent = proposalContentSchema.safeParse(proposal.content);
  const blocks = parsedContent.success ? parsedContent.data : [];

  let signature: ProposalPrintData["signature"] = null;
  const { data: sigRow } = await admin
    .from("signatures")
    .select("signer_name, signed_at, signature_image_path")
    .eq("proposal_id", proposal.id)
    .maybeSingle();

  if (sigRow) {
    const { data: signedUrlData } = await admin.storage
      .from("signatures")
      .createSignedUrl(sigRow.signature_image_path, 300);
    signature = {
      signerName: sigRow.signer_name,
      signedAt: sigRow.signed_at,
      imageUrl: signedUrlData?.signedUrl ?? null,
    };
  }

  return {
    proposal: {
      id: proposal.id,
      title: proposal.title,
      client_name: proposal.client_name,
      currency: proposal.currency,
      total_amount_minor: proposal.total_amount_minor,
      brand_color: proposal.brand_color,
      logo_url: proposal.logo_url,
      status: proposal.status,
    },
    blocks,
    signature,
  };
}
