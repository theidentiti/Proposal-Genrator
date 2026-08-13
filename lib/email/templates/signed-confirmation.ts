import { emailLayout, emailButton } from "./layout";

export function signedConfirmationEmail(params: {
  recipient: "owner" | "client";
  proposalTitle: string;
  signerName: string;
  signedAt: string;
  proposalUrl: string;
}) {
  const when = new Date(params.signedAt).toLocaleString();
  const intro =
    params.recipient === "owner"
      ? `<strong>${params.signerName}</strong> signed <strong>${params.proposalTitle}</strong> on ${when}.`
      : `You signed <strong>${params.proposalTitle}</strong> on ${when}. A copy is attached as a PDF for your records.`;

  const html = emailLayout({
    preheader: `${params.proposalTitle} was signed`,
    bodyHtml: `
      <p style="margin:0 0 16px;">${intro}</p>
      ${emailButton(params.proposalUrl, "View proposal")}
    `,
  });

  return { subject: `Signed: ${params.proposalTitle}`, html };
}
