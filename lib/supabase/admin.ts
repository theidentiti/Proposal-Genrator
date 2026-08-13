import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

// Service-role client. Bypasses RLS entirely. Only ever call this from
// server route handlers / server actions that need to write rows an
// unauthenticated visitor triggered (signatures, payments, webhooks) --
// see CLAUDE.md rule 2. The `server-only` import makes accidentally
// bundling this into client code a build-time error, not a runtime leak.
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
