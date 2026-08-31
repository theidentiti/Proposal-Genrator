import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { proposalContentSchema } from "@/lib/blocks/block";
import { getProposalViews } from "./queries";
import { ProposalEditor } from "./editor/proposal-editor";

export default async function ProposalEditorPage({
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
      "id, title, content, client_name, client_email, currency, expires_at, brand_color, logo_url, payment_required, slug, published_at, updated_at",
    )
    .eq("id", id)
    .single();

  if (error || !proposal) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("brand_color, logo_url")
    .eq("id", user.id)
    .single();

  const parsedContent = proposalContentSchema.safeParse(proposal.content);
  // Malformed stored content shouldn't be possible (writes are validated
  // in actions.ts), but if it ever happens, fail safe to an empty canvas
  // rather than crashing the whole editor.
  const blocks = parsedContent.success ? parsedContent.data : [];
  const views = await getProposalViews(supabase, proposal.id);

  return (
    <ProposalEditor
      proposalId={proposal.id}
      initialTitle={proposal.title}
      initialBlocks={blocks}
      initialViews={views}
      initialSettings={{
        clientName: proposal.client_name ?? "",
        clientEmail: proposal.client_email ?? "",
        currency: proposal.currency,
        expiresAt: proposal.expires_at ? proposal.expires_at.slice(0, 10) : "",
        brandColor: proposal.brand_color ?? profile?.brand_color ?? "",
        logoUrl: proposal.logo_url ?? profile?.logo_url ?? "",
        paymentRequired: proposal.payment_required,
      }}
      initialUpdatedAt={proposal.updated_at}
      slug={proposal.slug}
      initialPublishedAt={proposal.published_at}
      siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}
    />
  );
}
