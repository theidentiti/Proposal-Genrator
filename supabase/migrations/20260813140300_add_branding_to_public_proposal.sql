-- The public page needs brand_color/logo_url too (Prompt 6/7 use them
-- for accents and the header). Same safety design as the original
-- function -- unchanged otherwise.
--
-- Same reason as 20260813140100: CREATE OR REPLACE can't change a
-- table-returning function's output columns, so the prior signature
-- has to be dropped first.
drop function if exists public.get_public_proposal(text);

create function public.get_public_proposal(p_slug text)
returns table (
  title               text,
  client_name         text,
  content             jsonb,
  currency            text,
  total_amount_minor  bigint,
  status              public.proposal_status,
  expires_at          timestamptz,
  published_at        timestamptz,
  payment_required    boolean,
  brand_color         text,
  logo_url            text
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
    p.published_at,
    p.payment_required,
    p.brand_color,
    p.logo_url
  from public.proposals p
  where p.slug = p_slug
    and p.status not in ('draft', 'expired', 'archived')
    and p.published_at is not null
    and (p.expires_at is null or p.expires_at > now());
$$;
