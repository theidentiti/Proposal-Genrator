"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { proposalContentSchema } from "@/lib/blocks/block";
import { getOwnerContact } from "@/lib/email/get-owner-contact";
import { sendNotificationEmail } from "@/lib/email/send-notification";
import { proposalSentEmail } from "@/lib/email/templates/proposal-sent";
import { generateProposalDraft } from "@/lib/ai/generate-proposal-draft";
import { buildProposalContent } from "@/lib/ai/build-proposal-content";

export interface ProposalPatch {
  title?: string;
  content?: unknown;
  client_name?: string | null;
  client_email?: string | null;
  currency?: string;
  expires_at?: string | null;
  brand_color?: string | null;
  logo_url?: string | null;
  payment_required?: boolean;
  // Kept in sync with content's pricing_table block(s) by the caller
  // (computeProposalTotalMinor) so this summary column can't drift from
  // the actual block content -- see lib/blocks/pricing.ts.
  total_amount_minor?: number;
}

export interface SaveProposalResult {
  status: "saved" | "conflict" | "error";
  updatedAt?: string;
  message?: string;
}

/**
 * Conflict-safe autosave: the write only applies if `updated_at` still
 * matches what the editor last saw (optimistic concurrency via a
 * WHERE ... AND updated_at = $expected clause). If another tab/session
 * changed the row in between, zero rows match and this returns
 * "conflict" instead of silently overwriting -- "conflict safe updates"
 * per Prompt 5, not last-write-wins.
 */
export async function saveProposalAction(
  id: string,
  patch: ProposalPatch,
  expectedUpdatedAt: string,
): Promise<SaveProposalResult> {
  if (patch.content !== undefined) {
    const parsed = proposalContentSchema.safeParse(patch.content);
    if (!parsed.success) {
      return { status: "error", message: "Content failed validation, not saved." };
    }
    patch.content = parsed.data;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proposals")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .update(patch as any)
    .eq("id", id)
    .eq("updated_at", expectedUpdatedAt)
    .select("updated_at")
    .maybeSingle();

  if (error) {
    return { status: "error", message: error.message };
  }
  if (!data) {
    // Either a real conflict (row changed elsewhere) or the id doesn't
    // belong to this user (RLS already filtered it out) -- both look the
    // same here, and both correctly refuse to write.
    return { status: "conflict" };
  }

  return { status: "saved", updatedAt: data.updated_at };
}

export interface PublishProposalResult {
  status: "published" | "error";
  slug?: string;
  message?: string;
}

/**
 * Publishing doesn't generate a fresh slug -- proposals already get an
 * unguessable slug at creation time (Prompt 1's DB default). What
 * publish actually does: stamp published_at and move a draft into
 * 'sent', which is what get_public_proposal() requires before the link
 * becomes reachable at all.
 */
export async function publishProposalAction(id: string): Promise<PublishProposalResult> {
  const supabase = await createClient();

  const { data: current, error: fetchError } = await supabase
    .from("proposals")
    .select("status, owner_id, title, client_name, client_email")
    .eq("id", id)
    .single();
  if (fetchError) {
    return { status: "error", message: fetchError.message };
  }

  const isFirstPublish = current.status === "draft";

  const { data, error } = await supabase
    .from("proposals")
    .update({
      published_at: new Date().toISOString(),
      status: isFirstPublish ? "sent" : current.status,
    })
    .eq("id", id)
    .select("slug")
    .single();

  if (error) {
    return { status: "error", message: error.message };
  }

  // Only on the actual draft -> sent transition, not a republish (e.g.
  // after editing an already-live proposal) -- otherwise the client
  // would get a fresh "sent to you" email every time the owner tweaks
  // something.
  if (isFirstPublish && current.client_email) {
    const slug = data.slug;
    after(async () => {
      const owner = await getOwnerContact(current.owner_id);
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
      const { subject, html } = proposalSentEmail({
        clientName: current.client_name,
        senderName: owner?.senderName ?? "Your proposal sender",
        proposalTitle: current.title,
        proposalUrl: `${siteUrl}/p/${slug}`,
      });
      await sendNotificationEmail(
        { to: current.client_email as string, subject, html },
        { proposalId: id, eventType: "proposal_sent" },
      );
    });
  }

  return { status: "published", slug: data.slug };
}

/**
 * Copies a proposal's current content into a brand-new personal template
 * (owner_id = caller, is_system = false -- RLS's templates_insert_own
 * enforces the same pairing regardless). Lets the "Templates" page be a
 * closed loop rather than a one-way library of starter content only.
 */
export async function createTemplateFromProposalAction(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in.");

  const { data: proposal, error: fetchError } = await supabase
    .from("proposals")
    .select("title, content")
    .eq("id", id)
    .single();
  if (fetchError) throw fetchError;

  const { error } = await supabase.from("templates").insert({
    owner_id: user.id,
    name: proposal.title,
    content: proposal.content,
    is_system: false,
  });
  if (error) throw error;

  revalidatePath("/dashboard/templates");
}

export interface RegenerateProposalResult {
  status: "regenerated" | "error";
  message?: string;
}

/**
 * Re-runs generation from the same source_brief a proposal was originally
 * created from (see 20260813200000_add_source_brief_to_proposals.sql),
 * so the review screen's "Regenerate" button doesn't ask the owner to
 * paste the job description again. Price/currency/client name are never
 * re-derived from the model -- they stay whatever's already on the row.
 */
export async function regenerateProposalAction(id: string): Promise<RegenerateProposalResult> {
  const supabase = await createClient();

  const { data: current, error: fetchError } = await supabase
    .from("proposals")
    .select("source_brief, client_name, total_amount_minor, currency")
    .eq("id", id)
    .single();
  if (fetchError) {
    return { status: "error", message: fetchError.message };
  }
  if (!current.source_brief) {
    return {
      status: "error",
      message: "This proposal wasn't AI-generated, so there's nothing to regenerate from.",
    };
  }

  let content: ReturnType<typeof buildProposalContent>;
  try {
    const draft = await generateProposalDraft({
      jobDescription: current.source_brief,
      clientName: current.client_name ?? "the client",
      totalAmountMinor: current.total_amount_minor,
      currency: current.currency,
    });
    content = buildProposalContent(draft, current.total_amount_minor);
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? `Regeneration failed: ${err.message}` : "Regeneration failed.",
    };
  }

  const { error } = await supabase
    .from("proposals")
    .update({ content } as never)
    .eq("id", id);
  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath(`/dashboard/proposals/${id}/review`);
  return { status: "regenerated" };
}
