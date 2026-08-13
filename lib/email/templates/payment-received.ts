import { emailLayout, emailButton } from "./layout";

export function paymentReceivedEmail(params: {
  recipient: "owner" | "client";
  proposalTitle: string;
  amountFormatted: string;
  proposalUrl: string;
}) {
  const intro =
    params.recipient === "owner"
      ? `You received a payment of <strong>${params.amountFormatted}</strong> for <strong>${params.proposalTitle}</strong>.`
      : `Your payment of <strong>${params.amountFormatted}</strong> for <strong>${params.proposalTitle}</strong> was received. Thank you.`;

  const html = emailLayout({
    preheader: `Payment received for ${params.proposalTitle}`,
    bodyHtml: `
      <p style="margin:0 0 16px;">${intro}</p>
      ${emailButton(params.proposalUrl, "View proposal")}
    `,
  });

  return { subject: `Payment received: ${params.proposalTitle}`, html };
}
