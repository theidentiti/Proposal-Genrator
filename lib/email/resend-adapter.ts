import "server-only";
import { Resend } from "resend";
import type { EmailAdapter, SendEmailParams } from "./types";

// Field names and response shape (`{ data: { id }, error }`, doesn't
// throw on API errors) confirmed against Resend's own docs
// (resend.com/docs/send-with-nodejs, resend.com/docs/dashboard/emails/
// attachments) during this build session, not from memory alone. NOT
// independently verified with a real send: no RESEND_API_KEY was
// available in this environment.
export const resendAdapter: EmailAdapter = {
  async send({ to, subject, html, attachments }: SendEmailParams): Promise<{ id: string }> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error("RESEND_API_KEY is not set.");
    const from = process.env.EMAIL_FROM;
    if (!from) throw new Error("EMAIL_FROM is not set.");

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html,
      attachments: attachments?.map((a) => ({ path: a.path, filename: a.filename })),
    });

    if (error) {
      throw new Error(error.message);
    }
    return { id: data!.id };
  },
};
