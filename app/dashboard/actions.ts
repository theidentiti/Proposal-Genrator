"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createProposalAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data, error } = await supabase
    .from("proposals")
    .insert({ owner_id: user.id, title: "Untitled proposal" })
    .select("id")
    .single();

  if (error) throw error;

  redirect(`/dashboard/proposals/${data.id}`);
}

export async function duplicateProposalAction(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: original, error: fetchError } = await supabase
    .from("proposals")
    .select("title, client_name, client_email, content, currency, total_amount_minor")
    .eq("id", id)
    .single();
  if (fetchError) throw fetchError;

  const { error: insertError } = await supabase.from("proposals").insert({
    owner_id: user.id,
    title: `${original.title} (Copy)`,
    client_name: original.client_name,
    client_email: original.client_email,
    content: original.content,
    currency: original.currency,
    total_amount_minor: original.total_amount_minor,
    status: "draft",
  });
  if (insertError) throw insertError;

  revalidatePath("/dashboard");
}

export async function archiveProposalAction(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("proposals")
    .update({ status: "archived" })
    .eq("id", id);
  if (error) throw error;

  revalidatePath("/dashboard");
}

export async function deleteProposalAction(id: string) {
  const supabase = await createClient();
  // Cascades to proposal_views/signatures/payments/proposal_events via the
  // `on delete cascade` FKs from supabase/migrations/20260813120300.
  const { error } = await supabase.from("proposals").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/dashboard");
}
