import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { proposalContentSchema } from "@/lib/blocks/block";
import { BlockRenderer } from "@/components/blocks/block-renderer";
import { ProposalViewBeacon } from "@/components/proposal-view-beacon";
import { StickyActionBar } from "@/components/sticky-action-bar";

async function getProposal(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_proposal", { p_slug: slug });
  // A real DB/schema/RLS error and a legitimate empty result must look
  // identical to the visitor (both render "not found") -- but they must
  // NOT look identical in server logs, or a broken database silently
  // masquerades as "every slug is invalid" with no trace.
  if (error) {
    console.error(`get_public_proposal("${slug}") failed:`, error.message);
    return null;
  }
  return data?.[0] ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const proposal = await getProposal(slug);

  if (!proposal) {
    return { title: "Proposal" };
  }

  const title = proposal.client_name ? `Proposal for ${proposal.client_name}` : proposal.title;
  const description = "Review, sign, and pay this proposal online.";

  return {
    title,
    description,
    // og:image / twitter:image come from opengraph-image.tsx /
    // twitter-image.tsx (Next's file-convention auto-injection) --
    // deliberately not set here to avoid duplicating those tags.
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PublicProposalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const proposal = await getProposal(slug);

  if (!proposal) {
    const supabase = await createClient();
    const { data: visibility, error: visibilityError } = await supabase.rpc(
      "get_proposal_visibility",
      { p_slug: slug },
    );
    if (visibilityError) {
      console.error(`get_proposal_visibility("${slug}") failed:`, visibilityError.message);
    }

    if (visibility === "expired") {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 px-4 text-center">
          <h1 className="text-xl font-semibold">This proposal has expired</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            The link is no longer active. Reach out to whoever sent it to request a new one.
          </p>
        </div>
      );
    }

    notFound();
  }

  const parsedContent = proposalContentSchema.safeParse(proposal.content);
  const blocks = parsedContent.success ? parsedContent.data : [];

  const hasSignatureBlock = blocks.some((b) => b.type === "signature");
  const hasPaymentBlock = blocks.some((b) => b.type === "payment");

  return (
    <div className="flex min-h-full flex-col">
      <ProposalViewBeacon slug={slug} />

      {proposal.logo_url && (
        <div className="flex justify-center border-b py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={proposal.logo_url} alt="" className="h-8 object-contain" />
        </div>
      )}

      <main className="flex-1 pb-4">
        {blocks.map((block) => (
          <BlockRenderer
            key={block.id}
            block={block}
            editable={false}
            brandColor={proposal.brand_color}
            currency={proposal.currency}
            totalAmountMinor={proposal.total_amount_minor}
            slug={slug}
            proposalStatus={proposal.status}
            signerName={proposal.signer_name}
            signedAt={proposal.signed_at}
          />
        ))}
      </main>

      <StickyActionBar
        totalAmountMinor={proposal.total_amount_minor}
        currency={proposal.currency}
        hasSignatureBlock={hasSignatureBlock}
        hasPaymentBlock={hasPaymentBlock}
        paymentRequired={proposal.payment_required}
      />
    </div>
  );
}
