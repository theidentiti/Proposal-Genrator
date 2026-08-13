import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The single callback route for every email-link flow: signup
// confirmation, magic link sign-in, and password recovery. Uses the
// token_hash + type pattern (supabase.auth.verifyOtp), not the OAuth
// `code` exchange pattern -- there's no OAuth provider in this build, so
// that flow isn't implemented.
//
// UNVERIFIED: this route only works if the Supabase project's Auth email
// templates point their confirmation link at
// `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type={{ .Type }}&next=...`
// rather than the default hosted verify redirect. This needs to be
// checked/set in the Supabase dashboard (Authentication > Email Templates)
// against the live project -- it was not possible to confirm the
// project's current template configuration in this session.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/dashboard";

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) {
      redirect(next);
    }
  }

  redirect("/auth/auth-code-error");
}
