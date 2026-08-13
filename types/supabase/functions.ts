import type { Json } from "./database";
import type { PaymentProvider, PaymentStatus, ProposalStatus } from "./enums";

// `type`, not `interface` -- Args is checked against
// `Record<string, unknown> | never` by postgrest-js inside a conditional
// type, which only works for type-literal aliases. See
// tables/profiles.ts's header comment for the full explanation.
//
// Mirrors public.get_public_proposal(text) in
// supabase/migrations/20260813120700_public_proposal_function.sql, as
// updated by 20260813140100 (payment_required), 20260813140300
// (brand_color/logo_url), and 20260813160200 (signer_name/signed_at).
// Deliberately excludes id, owner_id, client_email and slug -- see the
// original migration's header comment for why.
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
  signer_name: string | null;
  signed_at: string | null;
};

// Mirrors public.get_proposal_visibility(text) in
// supabase/migrations/20260813150000_add_proposal_visibility_function.sql.
export type GetProposalVisibilityArgs = {
  p_slug: string;
};

export type GetProposalVisibilityReturns = "expired" | null;

// Mirrors public.record_signature(...) in
// supabase/migrations/20260813160300_add_record_signature_function.sql.
// Service-role only -- never called with the anon/authenticated client.
export type RecordSignatureArgs = {
  p_proposal_id: string;
  p_signer_name: string;
  p_signer_email: string;
  p_signature_image_path: string;
  p_ip: string | null;
  p_user_agent: string | null;
  p_consent_text: string;
};

export type RecordSignatureRow = {
  already_signed: boolean;
  signed_at: string;
};

// Mirrors public.record_payment_result(...) in
// supabase/migrations/20260813170000_add_record_payment_result_function.sql.
// Service-role only.
export type RecordPaymentResultArgs = {
  p_provider: PaymentProvider;
  p_provider_reference: string;
  p_status: PaymentStatus;
  p_amount_minor: number;
  p_currency: string;
  p_raw_payload: Json;
};

export type RecordPaymentResultRow = {
  already_processed: boolean;
  proposal_id: string | null;
};
