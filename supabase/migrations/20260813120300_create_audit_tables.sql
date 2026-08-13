-- Audit/evidence tables, all scoped to a parent proposal. These are
-- append-only by design: RLS (next migration) grants owners SELECT only,
-- no UPDATE/DELETE for anyone. on delete cascade is a deliberate choice --
-- these rows have no independent value once their parent proposal is gone.

create table public.proposal_views (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  ip inet,
  user_agent text,
  referrer text
);

create index proposal_views_proposal_id_idx on public.proposal_views (proposal_id);

create table public.signatures (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  signer_name text not null,
  signer_email text not null,
  signature_image_path text not null,
  signed_at timestamptz not null default now(),
  ip inet,
  user_agent text,
  consent_text text not null
);

create index signatures_proposal_id_idx on public.signatures (proposal_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  provider public.payment_provider not null,
  provider_reference text,
  amount_minor bigint not null check (amount_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  status public.payment_status not null default 'pending',
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index payments_proposal_id_idx on public.payments (proposal_id);

-- Webhook idempotency: a given provider reference can only back one
-- payment row. Partial (provider_reference can be null before a provider
-- assigns one, e.g. immediately after we create the pending row).
create unique index payments_provider_reference_idx
  on public.payments (provider, provider_reference)
  where provider_reference is not null;

create trigger set_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- proposal_events: single audit trail. event_type is free text, validated
-- at the application (Zod) layer -- see 20260813120100 for why this table
-- doesn't use an enum.
create table public.proposal_events (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  event_type text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index proposal_events_proposal_id_idx on public.proposal_events (proposal_id);
create index proposal_events_created_at_idx on public.proposal_events (created_at);
