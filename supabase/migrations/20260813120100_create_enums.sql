-- Status/category enums. Native Postgres enum types, not check-constrained
-- text, chosen because Supabase's TypeScript type generator has documented,
-- predictable behavior for native enums (they become a literal union type).
-- Whether check-constrained text is introspected the same way is not
-- confirmed, so enums avoid relying on that unverified behavior.
--
-- proposal_events.event_type deliberately does NOT get an enum -- it is an
-- open-ended, append-only audit log where the application will add new
-- event types over time. It is validated at the Zod layer instead.

create type public.proposal_status as enum (
  'draft',
  'sent',
  'viewed',
  'signed',
  'paid',
  'expired',
  'declined'
);

create type public.payment_provider as enum (
  'paystack',
  'stripe'
);

create type public.payment_status as enum (
  'pending',
  'succeeded',
  'failed',
  'refunded'
);
