import type { AuthError } from "@supabase/supabase-js";

// Translates Supabase Auth errors into user-facing copy.
//
// UNVERIFIED: `error.code` (a structured error code, e.g.
// 'invalid_credentials', 'email_not_confirmed', 'user_already_exists') is a
// relatively recent addition to @supabase/supabase-js. Its presence and
// exact values haven't been confirmed against this project's installed
// version on every code path, so this falls back to matching on
// `error.message` when `code` is absent or unrecognized -- don't assume
// the `code` branch is exhaustive.
export function mapAuthError(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "email_not_confirmed":
      return "Please confirm your email before signing in -- check your inbox for the confirmation link.";
    case "user_already_exists":
      return "That email is already registered. Try signing in instead.";
    case "over_email_send_rate_limit":
      return "Too many attempts. Please wait a moment and try again.";
    case "same_password":
      return "New password must be different from your current password.";
    case "weak_password":
      return "That password is too weak. Try a longer, less common one.";
  }

  const message = error.message.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return "Incorrect email or password.";
  }
  if (message.includes("email not confirmed")) {
    return "Please confirm your email before signing in -- check your inbox for the confirmation link.";
  }
  if (message.includes("already registered") || message.includes("already exists")) {
    return "That email is already registered. Try signing in instead.";
  }
  if (message.includes("expired") || message.includes("invalid")) {
    return "That link is invalid or has expired. Request a new one.";
  }

  return error.message;
}
