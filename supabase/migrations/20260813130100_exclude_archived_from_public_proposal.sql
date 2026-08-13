-- An archived proposal must not become publicly readable, same as a draft
-- or expired one. Re-defines get_public_proposal() (see
-- 20260813120700_public_proposal_function.sql for the full design notes,
-- which still apply unchanged) to also exclude 'archived'.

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
    and p.status not in ('draft', 'expired', 'archived')
    and p.published_at is not null
    and (p.expires_at is null or p.expires_at > now());
$$;
