-- Prompt 6 asks the public page to show a distinct "expired" state,
-- separate from a generic "not found" -- but get_public_proposal()
-- deliberately collapses "wrong slug" / "draft" / "expired" into the
-- same empty result (see 20260813120700's header comment), specifically
-- so a stranger can't use trial and error to confirm a guessed slug
-- belongs to a real draft.
--
-- This function adds a second, narrower signal on top of that, not a
-- replacement for it: it can reveal that a slug corresponds to a
-- proposal that WAS legitimately published and has since expired, but
-- it still cannot distinguish a draft/archived proposal's slug from a
-- slug that doesn't exist at all -- both return null here, exactly like
-- get_public_proposal() returns zero rows for both. The only new fact
-- this exposes is "this was once live and is now expired", which is
-- low-sensitivity (expiry isn't a secret, and only whoever already held
-- the original link would have any reason to check) and does not help
-- an attacker locate draft proposals, which was the actual threat
-- get_public_proposal()'s design defends against.
--
-- Flagging this explicitly: this is a security-adjacent decision, not
-- just a UI nicety, and it's worth a second look given how deliberately
-- narrow the original function's anti-enumeration design was.
create or replace function public.get_proposal_visibility(p_slug text)
returns text
language sql
security definer
stable
set search_path = ''
as $$
  select case
    when exists (
      select 1 from public.proposals p
      where p.slug = p_slug
        and p.published_at is not null
        and p.status not in ('draft', 'archived')
        and (p.status = 'expired' or (p.expires_at is not null and p.expires_at <= now()))
    ) then 'expired'
    else null
  end;
$$;

revoke all on function public.get_proposal_visibility(text) from public;
grant execute on function public.get_proposal_visibility(text) to anon, authenticated;
