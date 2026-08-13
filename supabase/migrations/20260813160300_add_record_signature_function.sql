-- Records a signature, flips the proposal to 'signed', and logs the
-- event, all in one transaction -- not three separate REST calls from
-- the route handler. That matters for idempotency: the unique
-- constraint on signatures.proposal_id (20260813160100) is what makes a
-- concurrent double-submit fail safely, but only if the insert, status
-- update, and event log either all happen or none do. Sequential
-- separate writes from the route handler could leave a signature row
-- with the status never having flipped, if the process died between
-- calls.
--
-- Service-role only, like every other write path for signatures. No
-- grant to anon/authenticated is added, matching how this project's
-- other service-role writes (proposal_views, proposal_events inserts
-- elsewhere) already work without an explicit grant -- service_role's
-- access to public schema objects is Supabase's own default, not
-- something these migrations have had to grant themselves anywhere so
-- far. Flagging this as consistent with existing precedent in this
-- schema, not independently re-verified here.
create or replace function public.record_signature(
  p_proposal_id uuid,
  p_signer_name text,
  p_signer_email text,
  p_signature_image_path text,
  p_ip inet,
  p_user_agent text,
  p_consent_text text
)
returns table (already_signed boolean, signed_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_signed_at timestamptz;
begin
  insert into public.signatures (
    proposal_id, signer_name, signer_email, signature_image_path, ip, user_agent, consent_text
  )
  values (
    p_proposal_id, p_signer_name, p_signer_email, p_signature_image_path, p_ip, p_user_agent, p_consent_text
  )
  returning public.signatures.signed_at into v_signed_at;

  update public.proposals set status = 'signed' where id = p_proposal_id;
  insert into public.proposal_events (proposal_id, event_type) values (p_proposal_id, 'signed');

  return query select false, v_signed_at;
exception
  when unique_violation then
    return query
      select true, s.signed_at from public.signatures s where s.proposal_id = p_proposal_id;
end;
$$;
