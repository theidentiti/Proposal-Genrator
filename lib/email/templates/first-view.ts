import { emailLayout, emailButton } from "./layout";

export function firstViewEmail(params: {
  proposalTitle: string;
  clientName: string | null;
  dashboardUrl: string;
}) {
  const who = params.clientName ?? "Your client";
  const html = emailLayout({
    preheader: `${who} viewed your proposal`,
    bodyHtml: `
      <p style="margin:0 0 16px;">${who} just opened <strong>${params.proposalTitle}</strong> for the first time.</p>
      ${emailButton(params.dashboardUrl, "View in dashboard")}
    `,
  });

  return { subject: `${who} viewed "${params.proposalTitle}"`, html };
}
