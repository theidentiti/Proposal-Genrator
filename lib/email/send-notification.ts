import "server-only";
import { resendAdapter } from "./resend-adapter";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SendEmailParams } from "./types";

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sends an email with a few immediate retries and NEVER throws -- a
 * failed email must never break the calling route's main flow (Prompt
 * 11's explicit requirement).
 *
 * HONEST LIMITATION: this is "retry", not "queue". Retries only happen
 * within this single request/process. If the server crashes mid-retry,
 * or every attempt fails, the email is gone -- logged to
 * proposal_events as `email_failed` for visibility, but nothing picks
 * it back up later. A real queue (a persisted outbox table plus a
 * worker or cron sweeping it) would be needed for at-least-once
 * delivery across restarts. That's real infrastructure this project
 * doesn't have yet, not something to fake here.
 */
export async function sendNotificationEmail(
  params: SendEmailParams,
  context: { proposalId: string; eventType: string },
): Promise<void> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await resendAdapter.send(params);
      return;
    } catch (err) {
      lastError = err;
      if (attempt < MAX_ATTEMPTS) {
        await sleep(RETRY_DELAY_MS * attempt);
      }
    }
  }

  console.error(
    `sendNotificationEmail: giving up after ${MAX_ATTEMPTS} attempts (${context.eventType} for ${context.proposalId}):`,
    lastError,
  );

  try {
    const admin = createAdminClient();
    await admin.from("proposal_events").insert({
      proposal_id: context.proposalId,
      event_type: "email_failed",
      metadata: { intended_event: context.eventType, error: String(lastError) },
    });
  } catch {
    // Logging the failure must not itself throw into the caller.
  }
}
