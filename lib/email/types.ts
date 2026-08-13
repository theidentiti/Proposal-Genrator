export interface EmailAttachment {
  filename: string;
  /** URL Resend fetches server-side, not raw bytes we push -- avoids
   * downloading and re-uploading the PDF ourselves when we already have
   * a signed URL for it. */
  path: string;
}

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  attachments?: EmailAttachment[];
}

export interface EmailAdapter {
  send(params: SendEmailParams): Promise<{ id: string }>;
}
