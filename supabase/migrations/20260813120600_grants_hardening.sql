-- Defense-in-depth on top of RLS: explicit table-level grants, rather than
-- relying on whatever default privileges a fresh Supabase project happens
-- to apply. UNVERIFIED: whether tables created via hand-written SQL
-- migrations (as opposed to the dashboard/CLI project-creation flow)
-- automatically receive the usual anon/authenticated baseline grants --
-- this migration makes that irrelevant by setting them explicitly.
--
-- RLS and table-level GRANTs are two independent gates. Even with zero RLS
-- policies for a role, that role still needs a GRANT to attempt the
-- operation at all. Making anon's grants explicit (and, for
-- signatures/payments, granting no insert to anyone but the service role)
-- means the failure mode for a disallowed operation is a clean permission
-- denial, with RLS as a redundant second layer.

-- anon: no table access at all. The only public read path is the
-- get_public_proposal() SECURITY DEFINER function (next migration), which
-- is granted EXECUTE directly and does not require any table grant.
revoke all on public.profiles from anon;
revoke all on public.templates from anon;
revoke all on public.proposals from anon;
revoke all on public.proposal_views from anon;
revoke all on public.signatures from anon;
revoke all on public.payments from anon;
revoke all on public.proposal_events from anon;

-- authenticated: full CRUD on owner-scoped tables (RLS still restricts to
-- own rows), select-only on audit tables, and explicitly NOT insert/update/
-- delete on proposal_views, signatures, payments, proposal_events -- those
-- are written only by server route handlers using the service role key,
-- which bypasses RLS and grants entirely.
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.templates to authenticated;
grant select, insert, update, delete on public.proposals to authenticated;

grant select on public.proposal_views to authenticated;
grant select on public.signatures to authenticated;
grant select on public.payments to authenticated;
grant select on public.proposal_events to authenticated;
