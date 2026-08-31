import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, ProposalStatus } from "@/types/supabase";
import type { Json } from "@/types/supabase/database";

export interface ProposalListRow {
  id: string;
  title: string;
  client_name: string | null;
  status: ProposalStatus;
  currency: string;
  total_amount_minor: number;
  updated_at: string;
  slug: string;
  // PostgREST embedded aggregate: one element holding the related count.
  // Typed explicitly via .returns() below rather than relying on the
  // hand-authored Database type's (absent) Relationships metadata to
  // infer this shape -- see types/supabase/database.ts's header comment.
  proposal_views: { count: number }[];
}

export interface ProposalListFilters {
  q?: string;
  status?: ProposalStatus;
}

// Search and status filtering both happen in this query -- i.e. server
// side, not by fetching everything and filtering in the browser.
export async function getProposals(
  supabase: SupabaseClient<Database>,
  filters: ProposalListFilters,
) {
  let query = supabase
    .from("proposals")
    .select(
      "id, title, client_name, status, currency, total_amount_minor, updated_at, slug, proposal_views(count)",
    )
    .order("updated_at", { ascending: false });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.q) {
    const escaped = filters.q.replace(/[%_]/g, (c) => `\\${c}`);
    query = query.or(`title.ilike.%${escaped}%,client_name.ilike.%${escaped}%`);
  }

  const { data, error } = await query.returns<ProposalListRow[]>();
  if (error) throw error;
  return data;
}

export interface RecentProposalRow {
  id: string;
  title: string;
  client_name: string | null;
  status: ProposalStatus;
  currency: string;
  total_amount_minor: number;
  updated_at: string;
}

// Lighter cousin of getProposals for the dashboard overview: no search/status
// filtering, just the most recently touched proposals.
export async function getRecentProposals(
  supabase: SupabaseClient<Database>,
  limit = 5,
): Promise<RecentProposalRow[]> {
  const { data, error } = await supabase
    .from("proposals")
    .select("id, title, client_name, status, currency, total_amount_minor, updated_at")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

export interface TemplateRow {
  id: string;
  name: string;
  description: string | null;
  content: Json;
  is_system: boolean;
  owner_id: string | null;
  updated_at: string;
}

// RLS (templates_select_own_or_system) already restricts this to the
// caller's own templates plus the shared is_system library -- no extra
// filtering needed here.
export async function getTemplates(supabase: SupabaseClient<Database>): Promise<TemplateRow[]> {
  const { data, error } = await supabase
    .from("templates")
    .select("id, name, description, content, is_system, owner_id, updated_at")
    .order("is_system", { ascending: false })
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data;
}

function startOfMonthISO(): string {
  const now = new Date();
  // UTC month boundary -- a simplification, not the viewer's local
  // timezone. Fine for a "this month" glance stat, worth revisiting if
  // exact monthly cutoffs ever matter for billing.
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export interface DashboardStats {
  sentThisMonth: number;
  signedThisMonth: number;
  paidThisMonth: number;
  // Grouped by currency rather than summed into one number -- summing
  // different currencies together would produce a meaningless total, and
  // CLAUDE.md's money rules exist precisely to avoid that kind of silent
  // error.
  wonThisMonth: { currency: string; amountMinor: number }[];
}

export async function getDashboardStats(
  supabase: SupabaseClient<Database>,
): Promise<DashboardStats> {
  const since = startOfMonthISO();

  const [sentResult, signedResult, paidResult, wonResult] = await Promise.all([
    supabase
      .from("proposals")
      .select("*", { count: "exact", head: true })
      .neq("status", "draft")
      .gte("published_at", since),
    supabase
      .from("signatures")
      .select("*", { count: "exact", head: true })
      .gte("signed_at", since),
    supabase
      .from("payments")
      .select("*", { count: "exact", head: true })
      .eq("status", "succeeded")
      .gte("created_at", since),
    supabase
      .from("payments")
      .select("amount_minor, currency")
      .eq("status", "succeeded")
      .gte("created_at", since),
  ]);

  if (sentResult.error) throw sentResult.error;
  if (signedResult.error) throw signedResult.error;
  if (paidResult.error) throw paidResult.error;
  if (wonResult.error) throw wonResult.error;

  const wonByCurrency = new Map<string, number>();
  for (const payment of wonResult.data ?? []) {
    wonByCurrency.set(
      payment.currency,
      (wonByCurrency.get(payment.currency) ?? 0) + payment.amount_minor,
    );
  }

  return {
    sentThisMonth: sentResult.count ?? 0,
    signedThisMonth: signedResult.count ?? 0,
    paidThisMonth: paidResult.count ?? 0,
    wonThisMonth: Array.from(wonByCurrency, ([currency, amountMinor]) => ({
      currency,
      amountMinor,
    })),
  };
}
