import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { renderProposalPdf } from "./render-proposal-pdf";

const PDF_SIGNED_URL_TTL_SECONDS = 300;

function pdfPath(proposalId: string) {
  return `${proposalId}.pdf`;
}

/** Renders and stores the PDF, overwriting any previous version for this
 * proposal (there's only ever one, kept current -- not a version
 * history). Returns whether it succeeded; failures are logged, never
 * thrown, per Prompt 11's "never let a failed [export] break the main
 * flow" (stated for email, applied here too since this is called from
 * the same request paths). */
export async function generateAndStoreProposalPdf(
  proposalId: string,
  slug: string,
): Promise<boolean> {
  try {
    const pdfBuffer = await renderProposalPdf(slug);
    const admin = createAdminClient();
    const { error } = await admin.storage
      .from("proposal-pdfs")
      .upload(pdfPath(proposalId), pdfBuffer, { contentType: "application/pdf", upsert: true });
    if (error) {
      console.error(`generateAndStoreProposalPdf: upload failed for ${proposalId}:`, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`generateAndStoreProposalPdf: render failed for ${proposalId}:`, err);
    return false;
  }
}

export async function getSignedProposalPdfUrl(proposalId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from("proposal-pdfs")
    .createSignedUrl(pdfPath(proposalId), PDF_SIGNED_URL_TTL_SECONDS);
  if (error) {
    console.error(`getSignedProposalPdfUrl failed for ${proposalId}:`, error.message);
    return null;
  }
  return data.signedUrl;
}
