import type { Json } from "../database";

export interface ProposalEventsRow {
  id: string;
  proposal_id: string;
  // Free text, not an enum -- see 20260813120100_create_enums.sql for why.
  event_type: string;
  metadata: Json | null;
  created_at: string;
}

export interface ProposalEventsInsert {
  id?: string;
  proposal_id: string;
  event_type: string;
  metadata?: Json | null;
  created_at?: string;
}

export interface ProposalEventsUpdate {
  id?: string;
  proposal_id?: string;
  event_type?: string;
  metadata?: Json | null;
  created_at?: string;
}
