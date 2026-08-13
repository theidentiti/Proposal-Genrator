export interface ProposalViewsRow {
  id: string;
  proposal_id: string;
  viewed_at: string;
  // SQL type is inet. Assumed to serialize as `string`.
  ip: string | null;
  user_agent: string | null;
  referrer: string | null;
}

export interface ProposalViewsInsert {
  id?: string;
  proposal_id: string;
  viewed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  referrer?: string | null;
}

export interface ProposalViewsUpdate {
  id?: string;
  proposal_id?: string;
  viewed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  referrer?: string | null;
}
