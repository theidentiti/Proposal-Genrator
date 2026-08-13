import type { Json } from "../database";

export interface TemplatesRow {
  id: string;
  owner_id: string | null;
  name: string;
  description: string | null;
  content: Json;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface TemplatesInsert {
  id?: string;
  // Nullable only for is_system rows (SQL check constraint enforces this
  // pairing) -- a non-system template always needs an owner_id.
  owner_id?: string | null;
  name: string;
  description?: string | null;
  content?: Json;
  is_system?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TemplatesUpdate {
  id?: string;
  owner_id?: string | null;
  name?: string;
  description?: string | null;
  content?: Json;
  is_system?: boolean;
  created_at?: string;
  updated_at?: string;
}
