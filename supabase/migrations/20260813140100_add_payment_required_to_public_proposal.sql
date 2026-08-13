-- The public page (and eventually the payment flow) needs to know
-- whether payment is required to complete acceptance, so it's added to
-- get_public_proposal()'s projection. Same safety design as the original
-- function (see 20260813120700's header comment) -- unchanged otherwise.
--
-- Postgres will not let CREATE OR REPLACE FUNCTION change a table-
-- returning function's output columns ("cannot change return type of
-- existing function... Row type defined by OUT parameters is
-- different"). Adding a column here counts as a return-type change, so
-- the old signature has to be dropped first.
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
  payment_required    boolean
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
    p.payment_required
  from public.proposals p
  where p.slug = p_slug
    and p.status not in ('draft', 'expired', 'archived')
    and p.published_at is not null
    and (p.expires_at is null or p.expires_at > now());
$$;
