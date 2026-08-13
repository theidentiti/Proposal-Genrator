// Shared setup for integration tests. Unlike lib/blocks/pricing.test.ts
// (a pure unit test, no external dependencies), these hit a REAL running
// server and the REAL linked Supabase project -- there is no local
// Supabase instance in this project (no Docker available when it was
// built). Run `npm run build && npm run start` (or `npm run dev`) in
// one terminal, then `npm run test:integration` in another.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";

export function getAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY must be set to run integration tests.",
    );
  }
  return createClient<Database>(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function createTestUser(admin: ReturnType<typeof getAdmin>, emailPrefix: string) {
  const email = `${emailPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@gmail.com`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: "TestPassword123!",
    email_confirm: true,
  });
  if (error || !data.user) throw new Error(`createTestUser failed: ${error?.message}`);
  return { id: data.user.id, email };
}

export async function deleteTestUser(admin: ReturnType<typeof getAdmin>, userId: string) {
  await admin.auth.admin.deleteUser(userId);
}

interface TestProposalOptions {
  ownerId: string;
  status?: string;
  content?: unknown[];
  currency?: string;
  totalAmountMinor?: number;
  clientEmail?: string | null;
  paymentRequired?: boolean;
}

export async function createTestProposal(admin: ReturnType<typeof getAdmin>, opts: TestProposalOptions) {
  const { data, error } = await admin
    .from("proposals")
    .insert({
      owner_id: opts.ownerId,
      title: "Integration Test Proposal",
      client_name: "Test Client",
      client_email: opts.clientEmail ?? "client@example.com",
      content: opts.content ?? [],
      currency: opts.currency ?? "USD",
      total_amount_minor: opts.totalAmountMinor ?? 0,
      status: opts.status ?? "draft",
      published_at: opts.status && opts.status !== "draft" ? new Date().toISOString() : null,
      payment_required: opts.paymentRequired ?? true,
    } as never)
    .select("id, slug")
    .single();
  if (error || !data) throw new Error(`createTestProposal failed: ${error?.message}`);
  return data as { id: string; slug: string };
}

export async function deleteTestProposal(admin: ReturnType<typeof getAdmin>, proposalId: string) {
  await admin.from("proposals").delete().eq("id", proposalId);
}

export function signatureBlock(consentText = "By signing below, I agree to the test terms.") {
  return {
    id: crypto.randomUUID(),
    type: "signature",
    schemaVersion: 1,
    settings: { consentText },
  };
}

export function paymentBlock(mode: "full" | "percentage_deposit" | "fixed_deposit" = "full") {
  return {
    id: crypto.randomUUID(),
    type: "payment",
    schemaVersion: 1,
    settings: { mode },
  };
}

export const TINY_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

export async function isServerReachable(): Promise<boolean> {
  try {
    const res = await fetch(BASE_URL, { method: "GET" });
    return res.ok || res.status < 500;
  } catch {
    return false;
  }
}
