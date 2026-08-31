# CLAUDE-LANDING.md

This file governs every landing page session. It is the Prompt L0 output from `landing_page_prompt_pack.md`. Read it before writing any marketing-site code.

`{{PRODUCT_NAME}}` has been resolved to **Proposal Generator** throughout this file — that is the product's real, already-established name (see `CLAUDE.md`, `package.json`, and the existing app UI). No other token substitution or section work has been done; this file only covers Prompt L0.

## Product truth

Proposal Generator is a proposal generator. A freelancer, studio or agency starts from a brief or a proven template, builds a branded proposal as a web page, publishes it to a private URL, and sends that URL to a client. The client reads it on a phone, toggles optional line items, signs with a drawn signature, and pays a deposit or the full amount on the same page. The owner sees when it was opened, signed and paid.

## Audience

Independent designers, developers, marketers, consultants and small agencies who currently send proposals as PDF or Google Docs, then chase signatures over WhatsApp and email, then chase payment separately. Primary market Nigeria, secondary market global. The page must speak Naira and dollars without feeling like two different products.

## The one job

The page has exactly one job: get the visitor to start a free proposal. Every section either moves that forward or gets cut.

## Design tokens

**Revised after L0/L1 shipped**, at explicit request, to read closer to Aave.com's aesthetic. This was a general-knowledge/visual-direction call, not a pixel-audited extraction — Aave's compiled CSS wasn't fetchable (empty responses on the stylesheet requests; the page is a client-rendered SPA), so only one detail is independently verified (their font is Inter, confirmed from the live `<head>`). Everything else below is informed by the brand's well-known public identity, applied as inspiration, not a copy: no Aave logo, wordmark, or literal copy anywhere on this site.

### Colour
- **Paper** `#FFFFFF` — page canvas, light throughout (no more Ink-background default).
- **Ink** `#1A1523` — primary text.
- **Brand Magenta** `#B6509E` and **Brand Teal** `#2EBAC6` — the two-tone accent. Used as a solid `#B6509E` for standard UI (buttons, focus rings, links) and as a magenta-to-teal gradient (`--gradient-brand`) reserved for the hero's primary action and one or two moments of real emphasis, never as a full-page wash.
- **Accepted** — reuses Brand Teal `#2EBAC6`, still only for signed and paid states, never decoratively (rule unchanged from L0).
- **Graphite** `#6B7280` — body copy.
- **Hairline** `#E8E6F0` — rules and borders.
- **Ink (dark section)** `#140F1F` — the closing CTA's inverted background.

### Type
- A single clean grotesque, Inter, for both display headlines and body copy — no separate display serif. Headlines lean on weight and size, not a second typeface.
- A tabular mono for every currency figure, price, percentage and counter. Numbers in a contract should look like numbers in a contract, and tabular figures stop prices from dancing when they animate.

### Shape
- Rounder than L0's original direction — generous corner radius on buttons and cards (≈20px), friendlier and less severe than a hairline-only aesthetic.

### Layout
- Single-column reading spine at roughly 1120px max width.
- Generous vertical rhythm.
- Hairline rules instead of card shadows.
- Section padding scales with viewport.
- Mobile first — this gets opened on phones.

### Signature element
The hero is a real proposal page rendered live inside a device frame, not a screenshot. On scroll into view it performs the actual product moment in sequence: an optional line item toggles off and the total animates down, a signature draws itself onto the signature pad, and the status pill flips from Sent to Signed to Paid. That single orchestrated moment is the thing this page is remembered by. Everything around it stays quiet.

## Rules

1. **Use supplied copy verbatim.** Do not rewrite headlines to sound more like marketing. If a line does not fit the layout, say so and propose an alternative — never silently edit.
2. **Never invent social proof.** No fake logos, no fake testimonials, no invented metrics, no fabricated awards, no made-up customer counts. Where a section needs real proof that hasn't been supplied, build the component and render an obvious placeholder that fails loudly in review, and list it in the report.
3. **No stock photography of people in offices.** Product surfaces, type and motion carry the page.
4. **Motion respects `prefers-reduced-motion`.** With reduced motion on, the hero shows the end state immediately rather than animating.
5. **Accessibility floor:** visible keyboard focus on every interactive element, semantic landmarks, alt text on meaningful imagery, contrast at AA or better on every text colour pair.
6. **Every file under roughly 300 lines.** Every task ends with a typecheck and a production build, and the result is reported honestly, including failures.
