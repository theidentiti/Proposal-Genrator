-- Prompt 5's proposal settings drawer needs "whether payment is required
-- to complete acceptance", which wasn't part of the original Prompt 1
-- proposals table. Adding it now as its own migration, flagged rather
-- than silently worked around.
--
-- Semantics: when true, a client must both sign AND pay before the
-- proposal is considered accepted (status flow through to 'paid'). When
-- false, signing alone completes acceptance. The actual status-transition
-- logic that reads this lives in Prompt 9/10's signing and payment routes
-- -- this migration only adds the column.
alter table public.proposals
  add column payment_required boolean not null default true;
