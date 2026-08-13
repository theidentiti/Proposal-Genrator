import type { Json } from "../database";
import type { PaymentProvider, PaymentStatus } from "../enums";

export interface PaymentsRow {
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
}

export interface PaymentsInsert {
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
}

export interface PaymentsUpdate {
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
}
