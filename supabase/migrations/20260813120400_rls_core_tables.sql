-- RLS: owner-scoped core tables. Owners get full CRUD on their own rows.
-- Anonymous visitors get nothing here at all -- the only public read path
-- is the get_public_proposal() function (20260813120700), which runs as
-- SECURITY DEFINER and never grants table access directly.

alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.proposals enable row level security;

-- profiles
create policy profiles_select_own on public.profiles
  for select using (id = auth.uid());

create policy profiles_insert_own on public.profiles
  for insert with check (id = auth.uid());

create policy profiles_update_own on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy profiles_delete_own on public.profiles
  for delete using (id = auth.uid());

-- templates: owners see their own templates; everyone signed in can also
-- see is_system templates (the shared platform library). Only ever a
-- service-role/admin path can create or edit an is_system row -- a regular
-- user's insert/update/delete is constrained to is_system = false.
create policy templates_select_own_or_system on public.templates
  for select using (owner_id = auth.uid() or is_system = true);

create policy templates_insert_own on public.templates
  for insert with check (owner_id = auth.uid() and is_system = false);

create policy templates_update_own on public.templates
  for update
  using (owner_id = auth.uid() and is_system = false)
  with check (owner_id = auth.uid() and is_system = false);

create policy templates_delete_own on public.templates
  for delete using (owner_id = auth.uid() and is_system = false);

-- proposals
create policy proposals_select_own on public.proposals
  for select using (owner_id = auth.uid());

create policy proposals_insert_own on public.proposals
  for insert with check (owner_id = auth.uid());

create policy proposals_update_own on public.proposals
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy proposals_delete_own on public.proposals
  for delete using (owner_id = auth.uid());
