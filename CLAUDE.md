# CLAUDE.md

This file governs every Claude Code session in this repository. Read it before writing any code.

## Product

A proposal generator platform. Users sign up, build web-based proposals from reusable templates, publish them to a public URL, and send that URL to a client. The client reads the proposal, signs it with a drawn signature, and pays a deposit or full amount on the same page.

## Stack

- Next.js, App Router, TypeScript, server components by default
- Supabase for Postgres, Auth, and Storage
- Tailwind for styling
- shadcn/ui for primitives
- Zod for validation
- Server actions and route handlers for all mutations
- No client-side data-fetching library
- No ORM beyond the Supabase client

## Engineering rules

1. **Never invent an API surface.** If you are unsure how a library or provider behaves, stop and say so rather than guessing. Ask for confirmation or for docs to be pasted in.
2. Every database mutation reachable by an unauthenticated visitor goes through a server route handler using the service role key. The service role key is never imported into client code.
3. Row Level Security is enabled on every table from day one. No table ships without policies.
4. All money is stored as integer minor units plus a currency code. Never floats.
5. Every task ends with a typecheck and a production build, and the result is reported honestly, including failures.
6. Keep files under roughly 300 lines. Split before that.

## Working agreement

- One prompt/task per session. Do not scaffold ahead of what was asked.
- Commit after every completed task so there is always an undo point.
- If a session starts drifting or guessing at an API, stop rather than pushing forward — restate the task fresh instead of compounding the guess.
