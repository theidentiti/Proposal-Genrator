// Row/Insert/Update are `type`, not `interface`, deliberately: postgrest-js
// checks these against `Record<string, unknown>` inside a conditional
// type, and TypeScript only synthesizes the implicit index signature that
// check needs for type-literal aliases, not for `interface` declarations.
// An `interface` here silently collapses every query's inferred type to
// `never` -- confirmed by isolating the exact failure against
// @supabase/supabase-js's source during Prompt 3. Keep every file in this
// directory using `type`, never `interface`.

export type ProfilesRow = {
  id: string;
  company_name: string | null;
  logo_url: string | null;
  brand_color: string | null;
  default_currency: string;
  // Added by 20260813180100 -- see that migration for why these three
  // and not a JSONB blob, and why other notification emails aren't
  // gated by them.
  notify_on_view: boolean;
  notify_on_signed: boolean;
  notify_on_payment: boolean;
  created_at: string;
  updated_at: string;
};

export type ProfilesInsert = {
  // No default in SQL: must match the auth.users row this profile belongs
  // to (normally supplied by the handle_new_user() trigger, not app code).
  id: string;
  company_name?: string | null;
  logo_url?: string | null;
  brand_color?: string | null;
  default_currency?: string;
  notify_on_view?: boolean;
  notify_on_signed?: boolean;
  notify_on_payment?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProfilesUpdate = {
  id?: string;
  company_name?: string | null;
  logo_url?: string | null;
  brand_color?: string | null;
  default_currency?: string;
  notify_on_view?: boolean;
  notify_on_signed?: boolean;
  notify_on_payment?: boolean;
  created_at?: string;
  updated_at?: string;
};
