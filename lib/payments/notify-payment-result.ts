import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOwnerContact } from "@/lib/email/get-owner-contact";
import { sendNotificationEmail } from "@/lib/email/send-notification";
import { paymentReceivedEmail } from "@/lib/email/templates/payment-received";
import { formatMoney } from "@/lib/format";

/** Shared by both webhook handlers and the verify-on-return fallback --
 * whichever of the three actually processes the payment (record_payment_
 * result's row lock ensures only one does) is responsible for calling
 * this once. Callers should wrap this in next/server's after() so it
 * runs post-response without delaying the webhook/verify response. */
export async function notifyPaymentSucceeded(
  proposalId: string,
  amountMinor: number,
  currency: string,
): Promise<void> {
  const admin = createAdminClient();
  const { data: proposal } = await admin
    .from("proposals")
    .select("owner_id, title, slug, client_email")
    .eq("id", proposalId)
    .maybeSingle();
  if (!proposal) return;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const proposalUrl = `${siteUrl}/p/${proposal.slug}`;
  const amountFormatted = formatMoney(amountMinor, currency);

  const tasks: Promise<void>[] = [];

  if (proposal.client_email) {
    tasks.push(
      sendNotificationEmail(
        {
          to: proposal.client_email,
          ...paymentReceivedEmail({
            recipient: "client",
            proposalTitle: proposal.title,
            amountFormatted,
            proposalUrl,
          }),
        },
        { proposalId, eventType: "payment_confirmation_client" },
      ),
    );
  }

  tasks.push(
    getOwnerContact(proposal.owner_id).then((owner) => {
      if (!owner || !owner.notifyOnPayment) return;
      return sendNotificationEmail(
        {
          to: owner.email,
          ...paymentReceivedEmail({
            recipient: "owner",
            proposalTitle: proposal.title,
            amountFormatted,
            proposalUrl,
          }),
        },
        { proposalId, eventType: "payment_confirmation_owner" },
      );
    }),
  );

  await Promise.all(tasks);
}
