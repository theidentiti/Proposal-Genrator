-- Private bucket for signature PNGs. Never public -- reads only ever
-- happen through short-lived signed URLs generated server-side with the
-- service role.
--
-- No RLS policies are added for storage.objects on this bucket, and
-- that absence is deliberate, matching the same pattern as the
-- signatures table itself (20260813120500): storage.objects already has
-- RLS enabled by default in Supabase projects, so with zero policies,
-- anon and authenticated get a clean default-deny on this bucket. Only
-- the service role (which bypasses RLS) can read, write, or list here --
-- exactly the "signature uploads are server-only" requirement.
insert into storage.buckets (id, name, public)
values ('signatures', 'signatures', false)
on conflict (id) do nothing;
