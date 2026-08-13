import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface OwnerContact {
  email: string;
  senderName: string;
  notifyOnView: boolean;
  notifyOnSigned: boolean;
  notifyOnPayment: boolean;
}

/** Owner email lives in auth.users, not profiles -- Prompt 1 never
 * copied it there, and there's no reason to duplicate it. Requires the
 * service role (admin.auth.admin.getUserById), same as everything else
 * in these notification triggers. */
export async function getOwnerContact(ownerId: string): Promise<OwnerContact | null> {
  const admin = createAdminClient();

  const [{ data: userData, error: userError }, { data: profile }] = await Promise.all([
    admin.auth.admin.getUserById(ownerId),
    admin
      .from("profiles")
      .select("company_name, notify_on_view, notify_on_signed, notify_on_payment")
      .eq("id", ownerId)
      .maybeSingle(),
  ]);

  if (userError || !userData?.user?.email) {
    console.error(`getOwnerContact: no email for owner ${ownerId}:`, userError?.message);
    return null;
  }

  return {
    email: userData.user.email,
    senderName: profile?.company_name ?? "Your proposal sender",
    notifyOnView: profile?.notify_on_view ?? true,
    notifyOnSigned: profile?.notify_on_signed ?? true,
    notifyOnPayment: profile?.notify_on_payment ?? true,
  };
}
