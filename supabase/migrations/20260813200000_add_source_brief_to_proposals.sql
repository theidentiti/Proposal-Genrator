-- AI-generated proposals store the raw job-description text they were
-- generated from, so "Regenerate" can re-run the same prompt without
-- asking the owner to paste it again. Null for hand-created proposals.
-- Owner-only field -- deliberately not exposed by get_public_proposal(),
-- the client has no reason to see the internal brief.
alter table public.proposals
  add column source_brief text;
