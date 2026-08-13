-- Prompt 3's dashboard needs an "archive" row action, but 'archived' was
-- not part of the original Prompt 1 status list (draft, sent, viewed,
-- signed, paid, expired, declined). Adding it now as a schema change,
-- flagged explicitly rather than silently worked around.
--
-- This migration does nothing else: Postgres does not allow a newly added
-- enum value to be used in the same transaction that added it, so the
-- follow-up migration that changes get_public_proposal()'s filter to also
-- exclude 'archived' lives in its own file.
alter type public.proposal_status add value if not exists 'archived';
