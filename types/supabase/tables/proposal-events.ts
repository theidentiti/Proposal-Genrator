import type { Json } from "../database";

// `type`, not `interface` -- see profiles.ts's header comment for why.

export type ProposalEventsRow = {
  id: string;
  proposal_id: string;
  // Free text, not an enum -- see 20260813120100_create_enums.sql for why.
  event_type: string;
  metadata: Json | null;
  created_at: string;
};

export type ProposalEventsInsert = {
  id?: string;
  proposal_id: string;
  event_type: string;
  metadata?: Json | null;
  created_at?: string;
};

export type ProposalEventsUpdate = {
  id?: string;
  proposal_id?: string;
  event_type?: string;
  metadata?: Json | null;
  created_at?: string;
};
