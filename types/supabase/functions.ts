import type { Json } from "./database";
import type { ProposalStatus } from "./enums";

// `type`, not `interface` -- Args is checked against
// `Record<string, unknown> | never` by postgrest-js inside a conditional
// type, which only works for type-literal aliases. See
// tables/profiles.ts's header comment for the full explanation.
//
// Mirrors public.get_public_proposal(text) in
// supabase/migrations/20260813120700_public_proposal_function.sql, as
// updated by 20260813140100 (payment_required) and 20260813140300
// (brand_color/logo_url). Deliberately excludes id, owner_id,
// client_email and slug -- see the original migration's header comment
// for why.
export type GetPublicProposalArgs = {
  p_slug: string;
};

export type GetPublicProposalRow = {
  title: string;
  client_name: string | null;
  content: Json;
  currency: string;
  total_amount_minor: number;
  status: ProposalStatus;
  expires_at: string | null;
  published_at: string | null;
  payment_required: boolean;
  brand_color: string | null;
  logo_url: string | null;
};

// Mirrors public.get_proposal_visibility(text) in
// supabase/migrations/20260813150000_add_proposal_visibility_function.sql.
export type GetProposalVisibilityArgs = {
  p_slug: string;
};

export type GetProposalVisibilityReturns = "expired" | null;
