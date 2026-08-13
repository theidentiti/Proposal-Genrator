-- Records a payment provider's result (from a webhook or the
-- verify-on-return fallback), moves the proposal to 'paid' on success,
-- and logs the event -- all in one transaction, with a row lock
-- (SELECT ... FOR UPDATE) so two concurrent deliveries of the same
-- result (a provider retrying a webhook, or a webhook racing the
-- verify-fallback) can't both pass the "not yet processed" check and
-- double-process. Same pattern as record_signature
-- (20260813160300), for the same reason: idempotency has to be a DB
-- guarantee, not an app-level check-then-act with a race window.
--
-- A payment already marked 'succeeded' is never overwritten by a later
-- call, regardless of what status that call reports -- once paid,
-- always paid, even if a webhook and the verify-fallback both fire for
-- the same event.
create or replace function public.record_payment_result(
  p_provider public.payment_provider,
  p_provider_reference text,
  p_status public.payment_status,
  p_amount_minor bigint,
  p_currency text,
  p_raw_payload jsonb
)
returns table (already_processed boolean, proposal_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payment record;
begin
  select * into v_payment
  from public.payments
  where provider = p_provider and provider_reference = p_provider_reference
  for update;

  if not found then
    return query select false, null::uuid;
    return;
  end if;

  if v_payment.status = 'succeeded' then
    return query select true, v_payment.proposal_id;
    return;
  end if;

  update public.payments
  set status = p_status,
      amount_minor = p_amount_minor,
      currency = p_currency,
      raw_payload = p_raw_payload
  where id = v_payment.id;

  if p_status = 'succeeded' then
    update public.proposals set status = 'paid' where id = v_payment.proposal_id;
    insert into public.proposal_events (proposal_id, event_type)
    values (v_payment.proposal_id, 'payment_succeeded');
  elsif p_status = 'failed' then
    insert into public.proposal_events (proposal_id, event_type)
    values (v_payment.proposal_id, 'payment_failed');
  end if;

  return query select false, v_payment.proposal_id;
end;
$$;
