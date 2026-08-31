import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export interface ProposalViewRow {
  id: string;
  viewed_at: string;
  referrer: string | null;
}

// RLS (proposal_views_select_owner) already restricts this to views on
// proposals the caller owns -- no extra filtering needed here.
export async function getProposalViews(
  supabase: SupabaseClient<Database>,
  proposalId: string,
): Promise<ProposalViewRow[]> {
  const { data, error } = await supabase
    .from("proposal_views")
    .select("id, viewed_at, referrer")
    .eq("proposal_id", proposalId)
    .order("viewed_at", { ascending: false });
  if (error) throw error;
  return data;
}
