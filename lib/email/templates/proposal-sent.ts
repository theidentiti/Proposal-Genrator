import { emailLayout, emailButton } from "./layout";

export function proposalSentEmail(params: {
  clientName: string | null;
  senderName: string;
  proposalTitle: string;
  proposalUrl: string;
}) {
  const greeting = params.clientName ? `Hi ${params.clientName},` : "Hi,";
  const html = emailLayout({
    preheader: `${params.senderName} sent you a proposal`,
    bodyHtml: `
      <p style="margin:0 0 16px;">${greeting}</p>
      <p style="margin:0 0 16px;">${params.senderName} has sent you a proposal: <strong>${params.proposalTitle}</strong>.</p>
      <p style="margin:0 0 16px;">You can review it, sign, and pay online.</p>
      ${emailButton(params.proposalUrl, "View proposal")}
    `,
  });

  return { subject: `${params.senderName} sent you a proposal: ${params.proposalTitle}`, html };
}
