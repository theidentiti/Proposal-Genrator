# Proposal Generator

A platform for building web-based proposals from reusable templates, publishing them to a public URL, and collecting a client's signature and payment on the same page.

Status: **project constitution stage.** `CLAUDE.md` is in place; no application code has been scaffolded yet. The steps below describe the target setup workflow that later build sessions will make real — they will not produce a running app today.

## Stack

Next.js (App Router, TypeScript) · Supabase (Postgres, Auth, Storage) · Tailwind · shadcn/ui · Zod · Paystack · Stripe

## Prerequisites

- Node.js 20+
- pnpm (or npm/yarn — pnpm assumed below)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- A Supabase project (or `supabase start` for a local instance)
- Paystack and Stripe accounts (test mode is fine to start)

## Setup

1. Install dependencies:
   ```
   pnpm install
   ```
2. Copy the environment template and fill in real values:
   ```
   cp .env.example .env.local
   ```
3. Link to your Supabase project (or start a local one):
   ```
   supabase link --project-ref <your-project-ref>
   # or
   supabase start
   ```
4. Apply database migrations:
   ```
   supabase db push
   ```
5. Run the dev server:
   ```
   pnpm dev
   ```

## Notes

- No secret key (Supabase service role, Paystack secret, Stripe secret, webhook signing secrets) is ever used in client-side code. See `CLAUDE.md` for the full rules this project is built under.
- Money values are always integer minor units plus a currency code — never floating point.
