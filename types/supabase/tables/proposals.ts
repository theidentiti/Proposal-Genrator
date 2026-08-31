import type { Json } from "../database";
import type { ProposalStatus } from "../enums";

// `type`, not `interface` -- see profiles.ts's header comment for why.

export type ProposalsRow = {
  id: string;
  owner_id: string;
  title: string;
  client_name: string | null;
  client_email: string | null;
  slug: string;
  status: ProposalStatus;
  content: Json;
  currency: string;
  // SQL type is bigint. UNVERIFIED: the real Supabase CLI generator's
  // exact mapping for bigint/int8 columns hasn't been confirmed in this
  // session -- assumed `number` here to match common Supabase codegen
  // output, but bigint values beyond 2^53 would lose precision as
  // `number`. Re-check against real `supabase gen types` output.
  total_amount_minor: number;
  expires_at: string | null;
  published_at: string | null;
  // Added by 20260813140000 -- see that migration for semantics.
  payment_required: boolean;
  // Added by 20260813140200 -- per-proposal override of profiles'
  // brand_color/logo_url; null falls back to the profile default.
  brand_color: string | null;
  logo_url: string | null;
  // Added by 20260813200000 -- raw job-description text an AI-generated
  // proposal was built from, kept so "Regenerate" can re-run without
  // asking again. Null for hand-created proposals.
  source_brief: string | null;
  created_at: string;
  updated_at: string;
};

export type ProposalsInsert = {
  id?: string;
  owner_id: string;
  title: string;
  client_name?: string | null;
  client_email?: string | null;
  // Has a SQL default (random hex slug) but can be overridden.
  slug?: string;
  status?: ProposalStatus;
  content?: Json;
  currency?: string;
  total_amount_minor?: number;
  expires_at?: string | null;
  published_at?: string | null;
  payment_required?: boolean;
  brand_color?: string | null;
  logo_url?: string | null;
  source_brief?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type ProposalsUpdate = {
  id?: string;
  owner_id?: string;
  title?: string;
  client_name?: string | null;
  client_email?: string | null;
  slug?: string;
  status?: ProposalStatus;
  content?: Json;
  currency?: string;
  total_amount_minor?: number;
  expires_at?: string | null;
  published_at?: string | null;
  payment_required?: boolean;
  brand_color?: string | null;
  logo_url?: string | null;
  source_brief?: string | null;
  created_at?: string;
  updated_at?: string;
};
