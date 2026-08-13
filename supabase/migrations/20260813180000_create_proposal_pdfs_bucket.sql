-- Private bucket for generated proposal PDFs (Prompt 11). Same pattern
-- as the signatures bucket (20260813160000): never public, no RLS
-- policies added on purpose, so anon/authenticated get a clean
-- default-deny and only the service role can read/write. Reads happen
-- through short-lived signed URLs generated server-side.
insert into storage.buckets (id, name, public)
values ('proposal-pdfs', 'proposal-pdfs', false)
on conflict (id) do nothing;
