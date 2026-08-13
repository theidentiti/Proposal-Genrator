-- Prompt 5's proposal settings drawer asks for brand colour and logo per
-- proposal, but Prompt 1 only put those on `profiles` (the owner's
-- account-wide defaults). Flagging and fixing rather than silently
-- reusing the profile fields: a per-proposal override is genuinely
-- useful (different clients, different brand accents) and matches what
-- was asked for. `profiles.brand_color`/`logo_url` remain the fallback
-- when a proposal hasn't set its own -- that fallback is applied in
-- application code, not the database.
alter table public.proposals
  add column brand_color text check (brand_color is null or brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column logo_url text;
