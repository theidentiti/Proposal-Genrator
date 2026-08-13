export interface SignaturesRow {
  id: string;
  proposal_id: string;
  signer_name: string;
  signer_email: string;
  signature_image_path: string;
  signed_at: string;
  ip: string | null;
  user_agent: string | null;
  consent_text: string;
}

export interface SignaturesInsert {
  id?: string;
  proposal_id: string;
  signer_name: string;
  signer_email: string;
  signature_image_path: string;
  signed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  consent_text: string;
}

export interface SignaturesUpdate {
  id?: string;
  proposal_id?: string;
  signer_name?: string;
  signer_email?: string;
  signature_image_path?: string;
  signed_at?: string;
  ip?: string | null;
  user_agent?: string | null;
  consent_text?: string;
}
