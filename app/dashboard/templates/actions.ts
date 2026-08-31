"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { proposalContentSchema } from "@/lib/blocks/block";
import { computeProposalTotalMinor } from "@/lib/blocks/pricing";

// Templates carry no currency of their own (lib/blocks/settings/pricing-table.ts:
// a pricing table always renders in its parent proposal's currency) -- the
// new proposal always starts in USD, same as the example prices shown on
// the templates page, and the owner can change it in the editor.
export async function createProposalFromTemplateAction(templateId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: template, error: fetchError } = await supabase
    .from("templates")
    .select("name, content")
    .eq("id", templateId)
    .single();
  if (fetchError) throw fetchError;

  const parsed = proposalContentSchema.safeParse(template.content);
  const content = parsed.success ? parsed.data : [];

  const { data, error } = await supabase
    .from("proposals")
    .insert({
      owner_id: user.id,
      title: template.name,
      content,
      currency: "USD",
      total_amount_minor: computeProposalTotalMinor(content),
      status: "draft",
    })
    .select("id")
    .single();
  if (error) throw error;

  redirect(`/dashboard/proposals/${data.id}`);
}

export async function deleteTemplateAction(id: string) {
  const supabase = await createClient();
  // RLS (templates_delete_own) restricts this to owner_id = auth.uid() and
  // is_system = false -- a shared starter template can never be removed
  // through this path.
  const { error } = await supabase.from("templates").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/dashboard/templates");
}
