import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { proposalContentSchema } from "@/lib/blocks/block";
import { BlockRenderer } from "@/components/blocks/block-renderer";
import { ReviewActions } from "./review-actions";

export default async function ReviewProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const { data: proposal, error } = await supabase
    .from("proposals")
    .select(
      "id, title, content, currency, total_amount_minor, brand_color, logo_url, slug, status, published_at, source_brief",
    )
    .eq("id", id)
    .single();

  if (error || !proposal) {
    notFound();
  }

  const parsedContent = proposalContentSchema.safeParse(proposal.content);
  const blocks = parsedContent.success ? parsedContent.data : [];

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-6 py-3">
        <div>
          <p className="text-xs text-muted-foreground">Review before you publish</p>
          <h1 className="text-base font-semibold">{proposal.title}</h1>
        </div>
        <ReviewActions
          proposalId={proposal.id}
          slug={proposal.slug}
          isPublished={Boolean(proposal.published_at)}
          canRegenerate={Boolean(proposal.source_brief)}
        />
      </header>

      <div className="flex-1 bg-muted/20 py-8">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-lg border bg-background shadow-sm">
          {proposal.logo_url && (
            <div className="flex justify-center border-b py-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={proposal.logo_url} alt="" className="h-8 object-contain" />
            </div>
          )}
          {blocks.map((block) => (
            <BlockRenderer
              key={block.id}
              block={block}
              editable={false}
              brandColor={proposal.brand_color}
              currency={proposal.currency}
              totalAmountMinor={proposal.total_amount_minor}
              slug={proposal.slug}
              proposalStatus={proposal.status}
              signerName={null}
              signedAt={null}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
