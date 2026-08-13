-- A proposal can only ever be signed once. This is the actual guard
-- against double submission and replay -- not just an app-level check
-- before inserting (which has a race window), but a hard DB constraint
-- that makes a second insert for the same proposal fail outright. The
-- sign route (app/p/[slug]/sign/route.ts) treats a unique-violation on
-- this constraint as "already signed" and responds idempotently rather
-- than erroring.
alter table public.signatures
  add constraint signatures_proposal_id_unique unique (proposal_id);
