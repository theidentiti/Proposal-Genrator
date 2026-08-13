import type { Json } from "./database";
import type { ProposalStatus } from "./enums";

// Mirrors public.get_public_proposal(text) in
// supabase/migrations/20260813120700_public_proposal_function.sql.
// Deliberately excludes id, owner_id, client_email and slug -- see that
// migration's header comment for why.
export interface GetPublicProposalArgs {
  p_slug: string;
}

export interface GetPublicProposalRow {
  title: string;
  client_name: string | null;
  content: Json;
  currency: string;
  total_amount_minor: number;
  status: ProposalStatus;
  expires_at: string | null;
  published_at: string | null;
}
