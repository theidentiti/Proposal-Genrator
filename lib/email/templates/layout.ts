// Table-based, inline-styled HTML -- the well-documented pattern for
// email client compatibility (Outlook's rendering engine in particular
// ignores most modern CSS). Single column, fluid width capped at
// 480px, generous padding: reads fine on a phone without a separate
// mobile stylesheet, which is the pragmatic definition of "responsive"
// for email. Hand-written rather than a framework (e.g. @react-email)
// to avoid an extra dependency in an already large build session --
// worth reconsidering if these templates grow more complex.
export function emailLayout({ preheader, bodyHtml }: { preheader?: string; bodyHtml: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title></title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:24px 0;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:8px;">
<tr><td style="padding:32px;color:#111827;font-size:15px;line-height:1.5;">
${bodyHtml}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function emailButton(url: string, label: string): string {
  return `<a href="${url}" style="display:inline-block;margin-top:20px;padding:12px 20px;background-color:#111827;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;">${label}</a>`;
}
