export interface ProfilesRow {
  id: string;
  company_name: string | null;
  logo_url: string | null;
  brand_color: string | null;
  default_currency: string;
  created_at: string;
  updated_at: string;
}

export interface ProfilesInsert {
  // No default in SQL: must match the auth.users row this profile belongs
  // to (normally supplied by the handle_new_user() trigger, not app code).
  id: string;
  company_name?: string | null;
  logo_url?: string | null;
  brand_color?: string | null;
  default_currency?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProfilesUpdate {
  id?: string;
  company_name?: string | null;
  logo_url?: string | null;
  brand_color?: string | null;
  default_currency?: string;
  created_at?: string;
  updated_at?: string;
}
