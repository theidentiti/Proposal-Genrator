// MANUALLY AUTHORED -- NOT CLI OUTPUT.
//
// This directory is a hand-written approximation of what
// `supabase gen types typescript` would produce, written because neither
// the Supabase CLI nor Docker was available, and no project was linked,
// when this schema was designed (see supabase/migrations/). It mirrors
// the migrations in supabase/migrations/ as of 2026-08-13.
//
// It must be REPLACED, not merged, by real generator output once a
// project exists to run one of:
//   supabase gen types typescript --linked
//   supabase gen types typescript --local
//
// Do not assume this is byte-for-byte what the CLI would produce --
// nullability of default-valued columns and the bigint/int8 mapping
// (flagged inline in tables/proposals.ts and tables/payments.ts) are the
// two biggest risk spots. Also note: this only claims to mirror the core
// `Database` interface shape, not any convenience generics (e.g. a
// `Tables<'x'>` helper) the real CLI output may or may not additionally
// include -- that wasn't independently confirmed either.

import type { ProfilesInsert, ProfilesRow, ProfilesUpdate } from "./tables/profiles";
import type { TemplatesInsert, TemplatesRow, TemplatesUpdate } from "./tables/templates";
import type { ProposalsInsert, ProposalsRow, ProposalsUpdate } from "./tables/proposals";
import type {
  ProposalViewsInsert,
  ProposalViewsRow,
  ProposalViewsUpdate,
} from "./tables/proposal-views";
import type { SignaturesInsert, SignaturesRow, SignaturesUpdate } from "./tables/signatures";
import type { PaymentsInsert, PaymentsRow, PaymentsUpdate } from "./tables/payments";
import type {
  ProposalEventsInsert,
  ProposalEventsRow,
  ProposalEventsUpdate,
} from "./tables/proposal-events";
import type { PaymentProvider, PaymentStatus, ProposalStatus } from "./enums";
import type {
  GetPublicProposalArgs,
  GetPublicProposalRow,
  GetProposalVisibilityArgs,
  GetProposalVisibilityReturns,
  RecordSignatureArgs,
  RecordSignatureRow,
  RecordPaymentResultArgs,
  RecordPaymentResultRow,
} from "./functions";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfilesRow;
        Insert: ProfilesInsert;
        Update: ProfilesUpdate;
        // Empty: this hand-authored schema doesn't model FK relationship
        // metadata. Required by @supabase/postgrest-js's GenericTable
        // constraint -- omitting it entirely breaks type inference on
        // every query (collapses to `never`), it's not just decorative.
        Relationships: [];
      };
      templates: {
        Row: TemplatesRow;
        Insert: TemplatesInsert;
        Update: TemplatesUpdate;
        Relationships: [];
      };
      proposals: {
        Row: ProposalsRow;
        Insert: ProposalsInsert;
        Update: ProposalsUpdate;
        Relationships: [];
      };
      proposal_views: {
        Row: ProposalViewsRow;
        Insert: ProposalViewsInsert;
        Update: ProposalViewsUpdate;
        Relationships: [];
      };
      signatures: {
        Row: SignaturesRow;
        Insert: SignaturesInsert;
        Update: SignaturesUpdate;
        Relationships: [];
      };
      payments: {
        Row: PaymentsRow;
        Insert: PaymentsInsert;
        Update: PaymentsUpdate;
        Relationships: [];
      };
      proposal_events: {
        Row: ProposalEventsRow;
        Insert: ProposalEventsInsert;
        Update: ProposalEventsUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_public_proposal: {
        Args: GetPublicProposalArgs;
        Returns: GetPublicProposalRow[];
      };
      get_proposal_visibility: {
        Args: GetProposalVisibilityArgs;
        Returns: GetProposalVisibilityReturns;
      };
      record_signature: {
        Args: RecordSignatureArgs;
        Returns: RecordSignatureRow[];
      };
      record_payment_result: {
        Args: RecordPaymentResultArgs;
        Returns: RecordPaymentResultRow[];
      };
    };
    Enums: {
      proposal_status: ProposalStatus;
      payment_provider: PaymentProvider;
      payment_status: PaymentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
