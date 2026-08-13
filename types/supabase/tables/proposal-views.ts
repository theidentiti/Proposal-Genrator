// `type`, not `interface` -- see profiles.ts's header comment for why.

export type ProposalViewsRow = {
  id: string;
  proposal_id: string;
  viewed_at: string;
  // SQL type is inet. Assumed to serialize as `string`.
  ip: string | null;
  user_agent: string | null;
  referrer: string | null;
};

export type ProposalViewsInsert = {
  id?: string;
  proposal_id: string;
  viewed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  referrer?: string | null;
};

export type ProposalViewsUpdate = {
  id?: string;
  proposal_id?: string;
  viewed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  referrer?: string | null;
};
