// `type`, not `interface` -- see profiles.ts's header comment for why.

export type SignaturesRow = {
  id: string;
  proposal_id: string;
  signer_name: string;
  signer_email: string;
  signature_image_path: string;
  signed_at: string;
  ip: string | null;
  user_agent: string | null;
  consent_text: string;
};

export type SignaturesInsert = {
  id?: string;
  proposal_id: string;
  signer_name: string;
  signer_email: string;
  signature_image_path: string;
  signed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  consent_text: string;
};

export type SignaturesUpdate = {
  id?: string;
  proposal_id?: string;
  signer_name?: string;
  signer_email?: string;
  signature_image_path?: string;
  signed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  consent_text?: string;
};
