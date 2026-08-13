import { notFound } from "next/navigation";
import { getProposalForPrint } from "@/lib/proposals/get-print-data";
import { BlockRenderer } from "@/components/blocks/block-renderer";
import { formatMoney } from "@/lib/format";

// Dedicated print layout, deliberately kept close to the public page's
// own rendering (same BlockRenderer components) so the PDF matches what
// the client actually saw rather than being a second design -- per
// Prompt 11. Differences from /p/[slug]: no sticky action bar, no view
// beacon (a PDF render isn't a visit), and a signature/pricing summary
// footer with the REAL signature image (via a short-lived signed URL),
// which the public page's projection deliberately never exposes.
export default async function PrintProposalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getProposalForPrint(slug);

  if (!data) {
    notFound();
  }

  const { proposal, blocks, signature } = data;

  return (
    <div className="mx-auto max-w-3xl bg-white px-8 py-10 text-black">
      {proposal.logo_url && (
        <div className="mb-6 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={proposal.logo_url} alt="" className="h-10 object-contain" />
        </div>
      )}

      <h1 className="mb-1 text-center text-2xl font-semibold">{proposal.title}</h1>
      {proposal.client_name && (
        <p className="mb-8 text-center text-sm text-muted-foreground">
          Prepared for {proposal.client_name}
        </p>
      )}

      {blocks.map((block) => (
        <BlockRenderer
          key={block.id}
          block={block}
          editable={false}
          brandColor={proposal.brand_color}
          currency={proposal.currency}
          totalAmountMinor={proposal.total_amount_minor}
          proposalStatus={proposal.status}
          signerName={signature?.signerName}
          signedAt={signature?.signedAt}
        />
      ))}

      <div className="mt-10 border-t pt-6">
        <p className="text-sm font-medium">
          Total: {formatMoney(proposal.total_amount_minor, proposal.currency)}
        </p>

        {signature && (
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Signature</p>
            {signature.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={signature.imageUrl} alt="Signature" className="h-20 object-contain" />
            )}
            <p className="mt-2 text-sm">{signature.signerName}</p>
            <p className="text-xs text-muted-foreground">
              Signed {new Date(signature.signedAt).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
