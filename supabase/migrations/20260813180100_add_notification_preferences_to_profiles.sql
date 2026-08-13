-- Prompt 11 requires every notification email to respect "a per user
-- notification preference stored on the profile" -- profiles had no such
-- column. Adding three booleans rather than one JSONB blob: there are
-- exactly three owner-facing notification types (view, signed, payment),
-- they're independent toggles, and plain columns are simpler to query
-- and index than unpacking JSON for something this small.
--
-- Deliberately NOT gated by a preference: the "proposal sent to client"
-- email and the client-facing halves of the signed/payment confirmation
-- emails. Those are transactional emails to the CLIENT triggered by the
-- owner's own actions (publishing, and the client's own signature/
-- payment), not notifications ABOUT the owner's proposal that the owner
-- might want to mute -- "per user notification preference" reads as
-- being about what the owner (the user with a profile) wants to hear
-- about, not whether their client gets a receipt.
alter table public.profiles
  add column notify_on_view boolean not null default true,
  add column notify_on_signed boolean not null default true,
  add column notify_on_payment boolean not null default true;
