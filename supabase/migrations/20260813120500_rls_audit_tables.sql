-- RLS: audit/evidence tables. Owners of the parent proposal may SELECT
-- (read view history, signatures, payments, the event trail) but there is
-- NO insert/update/delete policy for anyone, on any of these four tables.
--
-- This is deliberate, not an oversight:
--   * These rows are audit/evidence records (who viewed, who signed, what
--     was paid). Allowing an owner to edit or delete them would defeat
--     their purpose as evidence, so even owners get read-only access.
--   * Signature and payment INSERTs must be server-only, using the service
--     role key, which bypasses RLS entirely by design in Supabase. The
--     correct way to express "only the server can insert" is the absence
--     of an insert policy (RLS defaults to deny) combined with no
--     anon/authenticated table grant (see 20260813120600) -- not a policy
--     with a permissive-looking USING/WITH CHECK clause.
--   * If a row is ever legitimately wrong (e.g. a bad webhook payload),
--     correcting it should be an explicit, logged, service-role operation
--     outside normal app flow, not a client-facing UPDATE policy.

alter table public.proposal_views enable row level security;
alter table public.signatures enable row level security;
alter table public.payments enable row level security;
alter table public.proposal_events enable row level security;

create policy proposal_views_select_owner on public.proposal_views
  for select using (
    exists (
      select 1 from public.proposals p
      where p.id = proposal_views.proposal_id
        and p.owner_id = auth.uid()
    )
  );

create policy signatures_select_owner on public.signatures
  for select using (
    exists (
      select 1 from public.proposals p
      where p.id = signatures.proposal_id
        and p.owner_id = auth.uid()
    )
  );

create policy payments_select_owner on public.payments
  for select using (
    exists (
      select 1 from public.proposals p
      where p.id = payments.proposal_id
        and p.owner_id = auth.uid()
    )
  );

create policy proposal_events_select_owner on public.proposal_events
  for select using (
    exists (
      select 1 from public.proposals p
      where p.id = proposal_events.proposal_id
        and p.owner_id = auth.uid()
    )
  );
