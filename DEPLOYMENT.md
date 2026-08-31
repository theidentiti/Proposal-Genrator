# Deployment guide

This app has not been deployed anywhere yet as of this writing -- everything below
is what's needed to deploy it for the first time, and what to change when moving
from test-mode credentials to live ones.

## 1. Prerequisites

- A Vercel account (or any Node hosting that supports Next.js 16 App Router
  route handlers -- this guide assumes Vercel specifically).
- The Supabase project already in use (`wazxdykwwznddplywyoh` / eu-west-1),
  with all migrations pushed (`supabase db push`, see `supabase/migrations/`).
- Live-mode credentials for Stripe and, if you use it, Paystack. Test-mode
  keys work for a first deploy, but real payments need live keys.

## 2. Environment variables

Set every one of these in Vercel's Project Settings -> Environment Variables.
Mirrors `.env.example` -- treat that file as the source of truth if this
guide and it ever disagree.

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Same value as local dev |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same value as local dev |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret.** Never expose to client code. |
| `NEXT_PUBLIC_SITE_URL` | Your production URL, e.g. `https://your-app.vercel.app` or a custom domain. Used to build proposal links, OG image URLs, email links, and Stripe/Paystack return URLs -- getting this wrong breaks all of those at once. |
| `PAYSTACK_SECRET_KEY` | Not set in this build. Use the **live** key in production, not test. |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Not set in this build. Live key in production. |
| `STRIPE_SECRET_KEY` | Currently a **test** key (`sk_test_...`). Replace with a live key (`sk_live_...`) before accepting real payments. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Currently test (`pk_test_...`). Replace with live (`pk_live_...`) alongside the secret key. |
| `STRIPE_WEBHOOK_SECRET` | **Different value for test vs live mode**, and different again for local (`stripe listen`) vs each deployed environment. See below. |
| `RESEND_API_KEY` | Not set in this build. |
| `EMAIL_FROM` | Currently `onboarding@resend.dev` (Resend's no-verification-needed sandbox sender). Replace with an address on a domain you've verified in Resend before going live -- the sandbox sender is rate-limited and not meant for production. |

## 3. Supabase settings to update for the production domain

Authentication -> URL Configuration:
- **Site URL**: set to your production `NEXT_PUBLIC_SITE_URL`.
- **Redirect URLs**: add `https://your-domain/auth/confirm` (keep the
  `localhost:3000` one too if you still develop locally against this
  project).

Authentication -> Email Templates: confirm the confirmation/magic-link/
recovery templates still point at `{{ .SiteURL }}/auth/confirm?token_hash=
{{ .TokenHash }}&type={{ .Type }}&next=...` -- this was flagged as unverified
against the live project's actual template config back in Prompt 2 and was
never independently re-checked since.

## 4. Stripe: webhook endpoint

1. Stripe Dashboard -> Developers -> Webhooks -> Add endpoint.
2. URL: `https://your-domain/api/webhooks/stripe`.
3. Events to send: at minimum `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `checkout.session.expired`,
   `checkout.session.async_payment_failed` (the four this app's handler
   reads -- see `app/api/webhooks/stripe/route.ts`).
4. Copy the endpoint's **signing secret** (`whsec_...`) into
   `STRIPE_WEBHOOK_SECRET`.
5. Do this once for test mode (if you want a staging environment on test
   keys) and again for live mode -- they're different endpoints with
   different secrets in Stripe's dashboard.

**Local testing** (Stripe CLI not available in the environment this was
built in, so this project's webhook signature verification was tested by
hand instead -- see the Prompt 10 commit message for how):
```
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
prints a webhook secret to put in your local `.env.local`.

## 5. Paystack: webhook endpoint

Paystack Dashboard -> Settings -> API Keys & Webhooks -> set the webhook URL
to `https://your-domain/api/webhooks/paystack`. There's no separate signing
secret to configure -- Paystack signs with the same secret key you already
set as `PAYSTACK_SECRET_KEY` (confirmed against their docs, see
`app/api/webhooks/paystack/route.ts`'s header comment).

**This entire path was never tested against a real Paystack account** in
this build (no credentials were available). Test it for real with a
Paystack test key before trusting it with money.

## 6. Known deployment risks, specific to Vercel serverless

- **PDF generation** (`lib/pdf/render-proposal-pdf.ts`) now branches on
  `process.env.VERCEL`: local dev still uses the full `puppeteer` package,
  but the deployed path uses `puppeteer-core` + `@sparticuz/chromium` (a
  Chromium build made for read-only serverless filesystems), with both
  packages marked `serverExternalPackages` in `next.config.ts` so webpack
  doesn't try to bundle their native/binary-loading code. This is the
  standard fix, confirmed against `@sparticuz/chromium`'s own README, but
  **not yet live-verified against an actual Vercel deployment** -- test
  PDF generation for real immediately after the first deploy.
- **Rate limiting** (`lib/rate-limit.ts`) is in-memory, per-process. On
  Vercel, each function invocation may run in a different instance with
  its own memory, so this provides much weaker protection than it appears
  to. For real protection at scale, swap in a shared store (Upstash Redis
  is the common choice in the Vercel ecosystem).
- **Email retry** (`lib/email/send-notification.ts`) retries in-process
  only, no durable queue. A cold-start/timeout mid-retry loses the email
  (logged to `proposal_events` as `email_failed`, not retried later).

## 7. First deploy checklist

1. `vercel link` (or connect the GitHub repo in the Vercel dashboard).
2. Set all environment variables from section 2.
3. Deploy.
4. Update Supabase's Site URL / Redirect URLs (section 3) to the real
   deployed URL.
5. Configure the Stripe and Paystack webhook endpoints (sections 4-5)
   pointing at the real deployed URL, and set the resulting
   `STRIPE_WEBHOOK_SECRET`.
6. Send a real test payment through both providers in test mode before
   switching either to live keys.
7. Run `npm run test:integration` against the deployed URL
   (`TEST_BASE_URL=https://your-domain npm run test:integration`) to
   confirm the deployed instance behaves the same as local.
