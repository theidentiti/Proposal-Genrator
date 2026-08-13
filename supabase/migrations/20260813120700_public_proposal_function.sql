-- The only path by which an unauthenticated visitor can read a proposal:
-- a SECURITY DEFINER function that takes a slug and returns a narrow,
-- client-safe projection of a published, unexpired, non-draft proposal.
--
-- Safety mechanisms:
--   * Projection excludes id, owner_id, client_email, slug, and the
--     internal created_at/updated_at timestamps -- nothing a client-side
--     reader shouldn't see.
--   * "Wrong slug", "slug belongs to a draft", and "slug belongs to an
--     expired proposal" all collapse to the same outcome: zero rows, no
--     distinguishing error. A caller cannot use trial and error to confirm
--     a guessed slug is real but merely a draft, versus not existing at
--     all.
--   * status NOT IN ('draft', 'expired') and the expires_at timestamp
--     check are both present deliberately (belt-and-suspenders), in case a
--     background job hasn't yet flipped status to 'expired' even though
--     the timestamp has already passed.
--   * SET search_path = '' plus fully schema-qualifying every reference
--     inside the function body, so a caller-controlled search_path can't
--     shadow an object the function relies on.
--   * REVOKE ALL FROM PUBLIC then GRANT EXECUTE only to anon/authenticated
--     -- nothing is granted on the underlying proposals table itself to
--     either role; this function is the only door.
--
-- Explicitly OUT OF SCOPE here: rate-limiting slug-guessing attempts. This
-- function returning a uniform empty result per call stops it from leaking
-- *which* case failed, but does not stop repeated calls with random
-- 48-character hex guesses. That has to be handled at the route/edge
-- layer (e.g. rate limiting the /p/[slug] route), not the database.
--
-- UNVERIFIED against a live database in this session: that the role
-- owning this function (expected to be `postgres`, the migration-running
-- role) reliably bypasses RLS on public.proposals the way SECURITY
-- DEFINER + standard Postgres table-owner semantics implies. This should
-- be the first thing smoke-tested once a real Supabase project exists.

create or replace function public.get_public_proposal(p_slug text)
returns table (
  title               text,
  client_name         text,
  content             jsonb,
  currency            text,
  total_amount_minor  bigint,
  status              public.proposal_status,
  expires_at          timestamptz,
  published_at        timestamptz
)
language sql
security definer
stable
set search_path = ''
as $$
  select
    p.title,
    p.client_name,
    p.content,
    p.currency,
    p.total_amount_minor,
    p.status,
    p.expires_at,
    p.published_at
  from public.proposals p
  where p.slug = p_slug
    and p.status not in ('draft', 'expired')
    and p.published_at is not null
    and (p.expires_at is null or p.expires_at > now());
$$;

revoke all on function public.get_public_proposal(text) from public;
grant execute on function public.get_public_proposal(text) to anon, authenticated;
