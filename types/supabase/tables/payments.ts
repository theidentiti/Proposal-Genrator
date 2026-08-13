import type { Json } from "../database";
import type { PaymentProvider, PaymentStatus } from "../enums";

// `type`, not `interface` -- see profiles.ts's header comment for why.

export type PaymentsRow = {
  id: string;
  proposal_id: string;
  provider: PaymentProvider;
  provider_reference: string | null;
  // SQL type is bigint -- see the same caveat noted in tables/proposals.ts.
  amount_minor: number;
  currency: string;
  status: PaymentStatus;
  raw_payload: Json | null;
  created_at: string;
  updated_at: string;
};

export type PaymentsInsert = {
  id?: string;
  proposal_id: string;
  provider: PaymentProvider;
  provider_reference?: string | null;
  amount_minor: number;
  currency: string;
  status?: PaymentStatus;
  raw_payload?: Json | null;
  created_at?: string;
  updated_at?: string;
};

export type PaymentsUpdate = {
  id?: string;
  proposal_id?: string;
  provider?: PaymentProvider;
  provider_reference?: string | null;
  amount_minor?: number;
  currency?: string;
  status?: PaymentStatus;
  raw_payload?: Json | null;
  created_at?: string;
  updated_at?: string;
};
