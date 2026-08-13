-- Owner-scoped core tables: profiles, templates, proposals.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- profiles: one row per auth user, created automatically (trigger below).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  company_name text,
  logo_url text,
  brand_color text check (brand_color is null or brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  default_currency text not null default 'USD' check (default_currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create a profile row when a new auth user signs up. Standard
-- Supabase pattern; runs as SECURITY DEFINER because the inserting
-- session (the new user, mid-signup) has no profiles INSERT grant of
-- its own at that point.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, default_currency)
  values (new.id, 'USD');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- templates: reusable proposal content. is_system = true marks
-- platform-provided templates, owned by no particular user.
create table public.templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete cascade,
  name text not null,
  description text,
  content jsonb not null default '[]'::jsonb check (jsonb_typeof(content) = 'array'),
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint templates_owner_required_unless_system
    check (is_system = true or owner_id is not null)
);

create index templates_owner_id_idx on public.templates (owner_id);

create trigger set_templates_updated_at
  before update on public.templates
  for each row execute function public.set_updated_at();

-- proposals: the core object. slug is unique and unguessable (192 bits of
-- randomness, hex-encoded -- see 20260813120000 for why hex over base64url).
create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  client_name text,
  client_email text,
  slug text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  status public.proposal_status not null default 'draft',
  content jsonb not null default '[]'::jsonb check (jsonb_typeof(content) = 'array'),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  total_amount_minor bigint not null default 0 check (total_amount_minor >= 0),
  expires_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index proposals_owner_id_idx on public.proposals (owner_id);

create trigger set_proposals_updated_at
  before update on public.proposals
  for each row execute function public.set_updated_at();
