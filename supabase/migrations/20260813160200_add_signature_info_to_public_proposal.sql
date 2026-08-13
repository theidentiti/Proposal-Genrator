-- The public page needs to show "what was agreed and when" once a
-- proposal is signed (Prompt 9), so get_public_proposal() now also
-- returns the signer's name and signed_at timestamp -- nothing else
-- from the signatures row (no email, no IP, no user agent, no consent
-- text snapshot; those stay owner-only via the existing RLS policy).
--
-- This is a deliberate, narrow extension of the same pattern the
-- function already uses: once a proposal reaches 'signed', the identity
-- of whoever signed it is meant to be visible to anyone holding that
-- proposal's link, the same way a countersigned physical contract shows
-- both signatures to either party. It does not change what's visible
-- for a draft or unsigned proposal -- signer_name/signed_at are simply
-- null until a signature exists.
--
-- Same DROP-before-CREATE requirement as the previous two extensions of
-- this function (see 20260813140100's comment for why).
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
  logo_url            text,
  signer_name         text,
  signed_at           timestamptz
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
    p.logo_url,
    s.signer_name,
    s.signed_at
  from public.proposals p
  left join public.signatures s on s.proposal_id = p.id
  where p.slug = p_slug
    and p.status not in ('draft', 'expired', 'archived')
    and p.published_at is not null
    and (p.expires_at is null or p.expires_at > now());
$$;
