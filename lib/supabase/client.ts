import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/supabase";

// Browser-side Supabase client. Uses the publishable/anon key only --
// never import this from server-only code that holds the service role key.
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
