# Landing Page Build: Claude Code Prompt Pack (Addendum to the Proposal Generator pack)

Stack assumption, unchanged from the product pack: Next.js App Router, TypeScript, Tailwind, shadcn/ui, Supabase for the waitlist and auth handoff. The marketing site lives in the same repo under the `(marketing)` route group so the header, buttons and brand tokens stay in sync with the app.

How to use this: same rule as the product pack. One prompt per Claude Code session. Read the diff, run the page, then move on. Prompt L0 and the Copy Deck are load bearing. Everything after inherits them.

One thing you still owe this build before you run L2: replace every `{{PRODUCT_NAME}}` token with the real name. Do it once with find and replace, not per section.

***

## Prompt L0: Landing page constitution and design direction

> You are the design lead and front end engineer for the marketing site of a product we have already built. Before writing any page code, create `CLAUDE-LANDING.md` at the repo root. It governs every landing page session.
>
> Product truth to write into the file:
> {{PRODUCT_NAME}} is a proposal generator. A freelancer, studio or agency starts from a brief or a proven template, builds a branded proposal as a web page, publishes it to a private URL, and sends that URL to a client. The client reads it on a phone, toggles optional line items, signs with a drawn signature, and pays a deposit or the full amount on the same page. The owner sees when it was opened, signed and paid.
>
> Audience: independent designers, developers, marketers, consultants and small agencies who currently send proposals as PDF or Google Docs, then chase signatures over WhatsApp and email, then chase payment separately. Primary market Nigeria, secondary market global. So the page must speak Naira and dollars without feeling like two different products.
>
> The page has exactly one job: get the visitor to start a free proposal. Every section either moves that forward or gets cut.
>
> Design tokens to write into the file and derive everything from:
> • Colour: Ink `#0B1220` for primary text and dark sections. Paper `#FBFAF7` for the page canvas. Ink Blue `#2440C4` as the single brand accent, chosen because it is the colour of a signature on a contract. Accepted `#0F7A4D` used only for signed and paid states, never decoratively. Graphite `#5B6472` for body copy. Hairline `#E6E2D9` for rules and borders.
> • Type: a characterful serif for display headlines used with restraint, a clean grotesque for body, and a tabular mono for every currency figure, price, percentage and counter. The mono on money is deliberate. Numbers in a contract should look like numbers in a contract, and tabular figures stop prices from dancing when they animate.
> • Layout: a single column reading spine at roughly 1120px max width, generous vertical rhythm, hairline rules instead of card shadows. Section padding scales with viewport. Mobile first. This gets opened on phones.
> • Signature element: the hero is a real proposal page rendered live inside a device frame, not a screenshot. On scroll into view it performs the actual product moment in sequence: an optional line item toggles off and the total animates down, a signature draws itself onto the signature pad, and the status pill flips from Sent to Signed to Paid. That single orchestrated moment is the thing this page is remembered by. Everything around it stays quiet.
>
> Rules to write into the file:
> • Use the copy I supply verbatim. Do not rewrite headlines to sound more like marketing. If a line does not fit the layout, tell me and propose an alternative, do not silently edit.
> • Never invent social proof. No fake logos, no fake testimonials, no invented metrics, no fabricated awards, no made up customer counts. Where a section needs real proof I have not given you, build the component and render an obvious placeholder that fails loudly in review, and list it in your report.
> • No stock photography of people in offices. Product surfaces, type and motion carry the page.
> • Motion respects `prefers-reduced-motion`. With reduced motion on, the hero shows the end state immediately rather than animating.
> • Accessibility floor: visible keyboard focus on every interactive element, semantic landmarks, alt text on meaningful imagery, contrast at AA or better on every text colour pair.
> • Every file under roughly 300 lines. Every task ends with a typecheck and a production build and you report the real result including failures.
>
> Do not build sections yet. Show me the token file and a one paragraph statement of the aesthetic direction in your own words, so I can confirm we agree before you write a single component.

***

## Prompt L1: Section architecture and shared primitives

> Read `CLAUDE-LANDING.md`. Scaffold the marketing site skeleton only. No final copy yet, use short placeholder strings.
>
> Route group `(marketing)` with `/` as the landing page. Build these shared primitives first, since the whole page is assembled from them:
> • `Section` wrapper handling max width, vertical rhythm, optional dark inversion, and an optional eyebrow label.
> • `Eyebrow`, `DisplayHeading`, `BodyText`, `Rule` type primitives bound to the tokens.
> • `Button` in primary, secondary and ghost, with a small and default size, matching the in app button exactly so the marketing site and the product never drift.
> • `StatusPill` rendering draft, sent, viewed, signed, paid, expired using the same colours the product uses.
> • `MoneyFigure` that renders an amount in minor units plus currency code using the tabular mono, with an animated count transition. Reuse the pricing computation function from Prompt 4 of the product pack rather than writing a second one. If that function is not importable from here, say so and propose the smallest refactor that makes it shared.
> • `ScrollReveal` wrapper using the Intersection Observer, one shared configuration, no scattered per component animation logic.
>
> Section order on the page, top to bottom:
> 1. Header
> 2. Hero with the live proposal demo
> 3. Proof strip
> 4. The problem
> 5. How it works in three steps
> 6. Feature deep dive one: first draft in minutes
> 7. Feature deep dive two: the editor
> 8. Feature deep dive three: sign and get paid on the same page
> 9. Feature deep dive four: know what happens after you hit send
> 10. Templates
> 11. Security and trust
> 12. Comparison
> 13. Pricing
> 14. FAQ
> 15. Closing call to action
> 16. Footer
>
> Build the empty section shells in that order with correct spacing and heading hierarchy, then show me the page. Do not style the hero demo yet.

***

## Prompt L2: The copy deck

> Read `CLAUDE-LANDING.md`. Pour the following copy into the sections you built, verbatim. This copy is final. Your job is typography, hierarchy and layout, not wording.
>
> Two hard rules while you work:
> • Nothing on this page may claim a customer, a number, a logo or a quote that is not in this document.
> • Where the copy marks something as a placeholder, render it as a visible placeholder component, not as invented content.
>
> [PASTE THE FULL COPY DECK BELOW INTO THIS PROMPT]

***

# The Copy Deck

Everything below is ready to ship. Replace `{{PRODUCT_NAME}}` globally, then hand the whole deck to Claude Code inside Prompt L2.

## 1. Header

No logo mark. Wordmark only, set in the display serif at the same optical weight as the nav, because a mark you do not have yet is worse than a name set well.

Wordmark: `{{PRODUCT_NAME}}`

Nav links, left to right: `How it works` `Features` `Templates` `Pricing` `FAQ`

Right side actions: `Sign in` as a ghost link, `Start free` as the primary button.

Mobile: wordmark left, `Start free` right, everything else in a sheet behind a menu button labelled `Menu`.

Behaviour: transparent over the hero, then on scroll it condenses to a solid Paper bar with a hairline bottom border and the primary button stays visible at all times. That button is the whole point of the header.

## 2. Hero

Eyebrow: `Proposals that close themselves`

Headline: `Send a proposal your client can sign and pay on the spot.`

Subhead: `Turn a brief into a branded proposal page in minutes. Your client opens one link on their phone, reads it, signs it, and pays the deposit before the call has cooled off.`

Primary button: `Start free, no card`
Secondary button: `See a live proposal`

Under the buttons, one line of small Graphite text: `Free while you are getting started. Paystack for Naira, Stripe for everything else.`

Live demo frame caption, set small and mono under the device: `Live preview. This is the real published page, not a screenshot.`

Alternative headlines, if the first one breaks the layout or you want to test:
• `Stop sending PDFs. Start sending pages that get signed.`
• `From brief to signed and paid, in one link.`
• `The proposal is the close. Make it feel like it.`

## 3. Proof strip

Placeholder section. Do not invent anything here.

Intended content once real: a single line of logos or a one line customer count. Until Emmanuel supplies real names with permission, render the component with the string `PROOF PENDING` in the mono face and a visible dashed outline in the dev build, and hide the entire section in production behind a flag `NEXT_PUBLIC_SHOW_PROOF=false`.

Placeholder copy that is honest and can ship today if you want something in the slot:
`Built by a product designer who got tired of chasing signatures on WhatsApp.`

## 4. The problem

Eyebrow: `The gap between yes and paid`

Headline: `Your work wins the deal. Your paperwork loses the week.`

Body: `The call goes well. Then the proposal turns into a PDF that looks fine on your laptop and cramped on their phone. They say they will review it. Nobody knows if they opened it. Signing means printing, scanning or downloading some other tool. Paying means a separate invoice, a separate reminder, and a separate silence. By the time the money moves, the excitement has left the room.`

Then three short contrast pairs, each as a single line, with the first half in Graphite and the second half in Ink:

• `A PDF that pinches on mobile. A page built for the screen it opens on.`
• `Print, sign, scan, resend. Sign with a finger, in the same tab.`
• `Invoice later, chase forever. Deposit collected the moment they say yes.`

## 5. How it works

Eyebrow: `Three steps`

Headline: `Brief in. Signed and paid out.`

Numbered steps are appropriate here because this genuinely is a sequence. Use `01 / 02 / 03` in the mono face.

01
Title: `Start from a brief or a template`
Body: `Paste the brief from your discovery call, or pick a template you already know converts. You get a structured first draft with your sections in your order, not a blank page and a blinking cursor.`

02
Title: `Make it yours, fast`
Body: `Edit directly on the page. Drop in scope, timeline, pricing and optional add ons. Set your brand colour and logo once and every proposal after that carries it.`

03
Title: `Send one link`
Body: `Publish and share the URL. Your client reads, toggles the optional items they want, signs, and pays. You get the notification, the PDF and the money.`

## 6. Feature deep dive one: first draft in minutes

Eyebrow: `First draft`

Headline: `Write the proposal in the time it takes to make coffee.`

Body: `Describe the project the way you would explain it to a colleague. Attach the call transcript or the client brief if you have one. Pick the template you want it poured into. You get a full draft, section by section, in your structure.`

Three supporting bullets:
• `Your template order is never rearranged. The sequence that converts is the asset, so the draft fills your sections instead of inventing its own.`
• `It will not make things up about you. Case studies, metrics and credentials come from your company profile or they do not appear at all. Anything it cannot ground is flagged for you before you publish.`
• `Prices stay empty until you set them. The editor will not let you publish a proposal with an unpriced line item.`

Small print line under the section: `Drafting is assistive. You review and approve every word before a client sees it.`

## 7. Feature deep dive two: the editor

Eyebrow: `The editor`

Headline: `Edit on the page, not in a form.`

Body: `Click the headline and type. Drag a section to move it. The canvas you edit is the exact page your client opens, so there is no preview surprise and no export step.`

Four supporting bullets:
• `Sections for cover, scope, pricing, timeline, team, testimonials, FAQ and terms.`
• `A pricing table with quantities, tax and optional line items your client can switch on or off. The total updates live for both of you.`
• `Brand colour, logo, currency and expiry date live in one settings drawer.`
• `Autosave with a real saved indicator, so you can close the tab mid sentence.`

## 8. Feature deep dive three: sign and get paid

Eyebrow: `Signature and payment`

Headline: `The yes and the deposit happen in the same breath.`

Body: `A sticky bar sits at the bottom of every published proposal. Accept, sign, pay. Your client never leaves the page, never downloads anything, and never needs an account.`

Four supporting bullets:
• `Draw a signature with a finger, a stylus or a mouse, or type a name and have it set in script.`
• `Every signature is stored with the timestamp, the IP address, the device and a snapshot of the exact wording that was agreed to.`
• `Charge the full amount, a percentage deposit, or a fixed deposit you choose per proposal.`
• `Naira runs on Paystack. Every other currency runs on Stripe. Your client sees the amount clearly before they commit.`

Honest small print, required, do not remove: `{{PRODUCT_NAME}} captures a simple electronic signature with a full audit trail. It is not legal advice. If your work needs a qualified or advanced electronic signature in your jurisdiction, confirm the requirement with a lawyer.`

## 9. Feature deep dive four: after you hit send

Eyebrow: `Tracking`

Headline: `Know the moment it lands.`

Body: `The worst part of sending a proposal is the silence that follows. You get told when it is opened, how many times, and where it stops. Follow up because you know something, not because it has been three days.`

Three supporting bullets:
• `Opened, viewed again, signed, paid. Each with a timestamp.`
• `A status on every proposal in your dashboard, and a monthly total of what you have won.`
• `Signed confirmation and a PDF sent to both sides automatically.`

## 10. Templates

Eyebrow: `Templates`

Headline: `Start from something that has already been paid for.`

Body: `Save any proposal you have sent as a reusable template, or start from one of ours. Client name, project name and scope drop in automatically, so reuse takes seconds and never leaves the last client's name in paragraph four.`

Render as a horizontally scrolling row of template thumbnails. Use only real template previews generated from the seeded system templates. If none exist yet at build time, render skeleton frames labelled `Template preview` rather than fake designs.

## 11. Security and trust

Eyebrow: `Trust`

Headline: `Boring where it should be boring.`

Four short blocks, icon optional, no decoration:
• `Private links. Every proposal URL is unguessable and expires on the date you set. Drafts are never publicly readable.`
• `Signatures stored privately. Signature images live in a private bucket and are served only through short lived signed links.`
• `Payments handled by Paystack and Stripe. Card details never touch our servers.`
• `Your data is yours. Export any proposal to PDF at any time. Delete your account and it goes with you.`

## 12. Comparison

Eyebrow: `Why not just`

Headline: `You already have three tools doing a third of this each.`

Build as a comparison table on desktop and stacked cards on mobile. Four columns: capability, `A PDF or Google Doc`, `A doc tool plus a signing tool`, `{{PRODUCT_NAME}}`.

Rows, in this order, with the cell values:

Reads well on a phone
• PDF or Doc: `Pinch and zoom`
• Two tools: `Depends on the export`
• {{PRODUCT_NAME}}: `Built for the phone first`

Client can sign it
• PDF or Doc: `Print, sign, scan`
• Two tools: `Second tool, second link`
• {{PRODUCT_NAME}}: `On the page, with a finger`

Client can pay it
• PDF or Doc: `Separate invoice`
• Two tools: `Separate invoice`
• {{PRODUCT_NAME}}: `Same page, deposit or full`

You know when it was opened
• PDF or Doc: `No`
• Two tools: `Sometimes`
• {{PRODUCT_NAME}}: `Every open, timestamped`

Optional items the client can choose
• PDF or Doc: `Rewrite and resend`
• Two tools: `Rewrite and resend`
• {{PRODUCT_NAME}}: `Toggles, total updates live`

Naira payments
• PDF or Doc: `Bank transfer and hope`
• Two tools: `Usually cards only`
• {{PRODUCT_NAME}}: `Paystack, natively`

Time from brief to sent
• PDF or Doc: `An evening`
• Two tools: `An evening plus setup`
• {{PRODUCT_NAME}}: `Minutes`

Do not name competitor brands in these column headers. Describe the category, not the company. It reads more confident and it keeps you out of trouble.

## 13. Pricing

Eyebrow: `Pricing`

Headline: `Free until it is making you money.`

Subhead: `Prices in Naira for Nigerian accounts and dollars everywhere else. Switch billing currency in settings. Annual billing gives you two months free.`

Currency toggle above the cards: `NGN` and `USD`. Billing toggle: `Monthly` and `Annual, save 2 months`.

CONFIRM BEFORE SHIPPING: the amounts below are a proposed structure, not verified prices. Emmanuel sets the final numbers. Claude Code should read them from a single `plans.ts` config object so a price change is one edit, and the JSON LD offers block must be generated from that same object rather than hardcoded.

Plan one
Name: `Starter`
Price: `Free`
Line under price: `Forever, no card`
For: `Your first few proposals`
Includes:
• `3 live proposals at a time`
• `5 AI drafts a month`
• `Signature capture and PDF export`
• `Open and view tracking`
• `{{PRODUCT_NAME}} badge on published pages`
Button: `Start free`

Plan two, marked as the recommended plan with a hairline outline in Ink Blue and a small mono tag reading `Most picked`
Name: `Pro`
Price: `NGN 18,000 a month` and `USD 19 a month`
Line under price: `Or two months free on annual`
For: `Freelancers sending real proposals`
Includes:
• `Unlimited proposals`
• `100 AI drafts a month`
• `Collect payments with Paystack and Stripe`
• `Your logo, your brand colour, no {{PRODUCT_NAME}} badge`
• `Unlimited saved templates`
• `Deposit or full payment on any proposal`
• `Email notifications on open, sign and payment`
Button: `Start free, upgrade later`

Plan three
Name: `Studio`
Price: `NGN 55,000 a month` and `USD 59 a month`
Line under price: `Includes 5 seats`
For: `Small teams sending together`
Includes:
• `Everything in Pro`
• `5 team seats, add more anytime`
• `Shared template library`
• `Custom domain on published proposals`
• `500 AI drafts a month across the team`
• `Priority support`
Button: `Start free`

Under the three cards, one line: `Payment processing fees are charged by Paystack or Stripe at their standard rates. {{PRODUCT_NAME}} does not take a percentage of what you get paid.`

That last line is a real differentiator. Keep it.

## 14. FAQ

Eyebrow: `Questions`

Headline: `The things people ask before they sign up.`

Build as an accordion, first item open, with FAQPage JSON LD generated from the same source array so the copy can never drift from the structured data.

`Is a signature collected here legally binding?`
`It captures a simple electronic signature with a full audit trail: the drawn signature, the signer name and email, the timestamp, the IP address, the device, and a snapshot of the exact terms shown on screen. That is what most freelance and agency work needs. It is not legal advice, and some contracts in some jurisdictions require a qualified or advanced electronic signature. If yours might, check with a lawyer before you rely on it.`

`Does my client need an account?`
`No. They open a link, read, sign and pay. Nothing to download, nothing to register for.`

`How do payments actually reach me?`
`Naira payments run through your Paystack account and dollar payments through your Stripe account. You connect them once in settings. Money settles to you on their normal schedule. We never hold your funds and we do not take a cut of the payment.`

`Can I collect a deposit instead of the full amount?`
`Yes. Per proposal you can ask for the full amount, a percentage, or a fixed deposit you set. The client sees exactly what they are paying before they confirm.`

`Will the AI make things up about my business?`
`It is not allowed to. It can only make factual claims about you using the company profile you fill in. Case studies, metrics, credentials and team members are never invented. If it cannot ground a claim it leaves a placeholder and flags it for your review, and it never sets a price you did not give it.`

`Can I use my own proposal templates?`
`Yes, and you should. Save any proposal you have sent as a template, or import the structure you already use. Your section order is preserved exactly, because that order is what closes.`

`What happens when a proposal expires?`
`The link stops rendering the proposal and shows an expired state instead. You choose the expiry date per proposal, or leave it open.`

`Can I export to PDF?`
`Yes. Every proposal exports to PDF, and a signed copy with the signature, signer details and final pricing is generated automatically and emailed to both sides.`

`What if I stop paying?`
`Your published proposals keep working and your data stays exportable. You drop back to the Starter limits for creating new ones.`

## 15. Closing call to action

Set on an Ink background, full bleed, one screen, no other content competing.

Headline: `The next proposal you send could be signed before lunch.`

Body: `Start free. Build one proposal. Send the link. If it does not feel better than the PDF you sent last week, you have lost fifteen minutes.`

Primary button: `Start free, no card`
Secondary link: `See a live proposal`

## 16. Footer

Four columns on desktop, stacked on mobile, hairline top border.

Column one: wordmark `{{PRODUCT_NAME}}` and under it, one line: `Proposals that get read, signed and paid.` Under that, the currency note: `Built in Lagos. Paid in Naira and dollars.`

Column two, heading `Product`: `How it works` `Features` `Templates` `Pricing` `Sign in`

Column three, heading `Company`: `About` `Contact` `Status`

Column four, heading `Legal`: `Terms of service` `Privacy policy` `Refund policy` `Electronic signature notice`

Bottom bar: `© {{CURRENT_YEAR}} {{PRODUCT_NAME}}. All rights reserved.` and on the right, social links as text labels rather than icons if the icon set is not final.

Legal pages must exist as real routes before launch, even if short. A footer link to a 404 is the fastest way to lose a paying customer at the moment they were about to trust you.

## 17. Microcopy, states and metadata

Buttons and labels, used consistently everywhere:
• Primary action, always: `Start free`
• Full version where there is room: `Start free, no card`
• Secondary: `See a live proposal`
• Header auth link: `Sign in`

Email capture, if used anywhere:
• Label: `Work email`
• Placeholder: `you@studio.com`
• Button: `Get early access`
• Success: `You are on the list. Check your inbox for the confirmation.`
• Error, invalid: `That email does not look right. Check the spelling.`
• Error, network: `That did not send. Try again in a moment.`
• Error, duplicate: `You are already on the list.`

404 page:
• Headline: `This page did not make the cut.`
• Body: `The link may be old or mistyped. The homepage is a good place to restart.`
• Button: `Back to home`

Expired proposal state, shown on a public proposal link that has passed its date:
• Headline: `This proposal has expired.`
• Body: `Ask the sender for a fresh link. They will see that you tried to open it.`

Cookie notice, only if analytics is added:
• Body: `We use one analytics cookie to see which pages work. Nothing personal, nothing sold.`
• Buttons: `Allow` and `No thanks`

SEO metadata:
• Title tag: `{{PRODUCT_NAME}} | Proposals your clients can sign and pay on the spot`
• Meta description: `Build a branded proposal page in minutes. Send one link. Your client reads it on their phone, signs it, and pays the deposit without leaving the page. Paystack and Stripe supported.`
• Open Graph title: `Send a proposal your client can sign and pay on the spot.`
• Open Graph description: `From brief to signed and paid, in one link.`
• Open Graph image: generate dynamically with the Next.js OG image route, rendering the wordmark, the headline and a Signed status pill on the Paper background. Do not ship a placeholder OG image. The link preview is the first impression in every WhatsApp share, and this product lives in WhatsApp shares.
• JSON LD: `SoftwareApplication` with the offers array generated from `plans.ts`, plus `FAQPage` generated from the FAQ array.

***

## Prompt L3: Hero demo, motion and the signature moment

> Read `CLAUDE-LANDING.md`. Build the hero demo, which is the one place on this page where you spend real effort.
>
> • Render a genuine published proposal inside a device frame using the same block components the product uses. Not an image, not a video. If the product components cannot be imported into the marketing route, say so and propose the smallest shared package refactor instead of duplicating them.
> • On scroll into view, run one orchestrated sequence, in this order, roughly 4 seconds total: an optional pricing line item toggles off and the total counts down using the `MoneyFigure` transition, a signature path draws itself onto the signature pad, then the status pill transitions Sent, then Signed, then Paid.
> • The sequence plays once. It does not loop, because a loop turns a proof point into wallpaper.
> • With `prefers-reduced-motion` set, render the final state immediately with no animation and no layout shift.
> • The `See a live proposal` button opens a real published demo proposal at a public URL, in a new tab.
> • Hero must not shift layout while loading. Reserve the frame dimensions. Measure and report your Cumulative Layout Shift.
>
> Report the design decisions you made and the ones you were unsure about. Do not quietly improvise a fallback.

***

## Prompt L4: Pricing section wired to config

> Build the pricing section from a single `lib/plans.ts` config exporting the three plans, each with name, tagline, audience line, feature array, NGN and USD amounts in minor units for monthly and annual, and a `recommended` flag.
>
> • Currency toggle defaults to NGN when the visitor resolves to Nigeria and USD otherwise, using a request header check with a manual override that persists in a cookie. If a reliable geo signal is not available in this deployment target, say so and default to NGN with the toggle clearly visible rather than guessing.
> • Billing toggle switches monthly and annual with an animated price transition using `MoneyFigure`.
> • Every plan button routes to sign up with the plan preselected as a query parameter the app reads.
> • Generate the JSON LD offers from `plans.ts` so the structured data can never contradict the visible price.
> • Render the processing fee note exactly as written in the copy deck.
>
> Do not invent price points. Use exactly the numbers in the config I supply, and if a number is missing, stop and ask.

***

## Prompt L5: Responsive, accessibility and performance pass

> Full quality pass on the landing page.
>
> • Test at 360, 390, 768, 1024, 1280 and 1536 pixel widths. Fix every overflow, orphaned heading and cramped tap target. Minimum tap target 44 pixels.
> • Keyboard walk the entire page. Every interactive element reachable in a sensible order with a visible focus ring. The FAQ accordion operable by keyboard. The mobile menu trapping focus and closing on escape.
> • Screen reader pass: landmarks, heading order with no skipped levels, accessible names on icon only controls, `aria-expanded` on the accordion and menu.
> • Contrast audit on every text and background pair against the tokens. Report any pair below AA and fix it rather than waiving it.
> • Performance: fonts self hosted with `font-display: swap` and preloaded, images in modern formats with correct dimensions, no client JavaScript in sections that do not need it.
> • Run Lighthouse and report the real numbers for performance, accessibility, best practices and SEO. Target above 95 on accessibility and above 90 on performance. If you cannot hit it, tell me what is holding it down instead of adjusting the target.

***

## Prompt L6: Conversion instrumentation and honest launch report

> Final pass.
>
> • Add lightweight analytics events, privacy respecting, on: hero primary click, header primary click, closing primary click, pricing plan click with plan name and currency, live demo click, FAQ item opened with the question, and scroll depth at 25, 50, 75 and 100 percent. Name events consistently and document them in a single file.
> • Confirm no secret, key or internal URL is reachable in the client bundle. Prove it by inspecting the built output.
> • Add `robots.txt`, `sitemap.xml`, and a canonical URL.
> • Verify every footer link resolves to a real page. List any that do not.
> • Verify the OG image renders correctly by fetching the OG route and describing the output.
>
> Then give me an honest launch report: what is production ready, what is fragile, what you had to guess at, which copy lines you struggled to fit and what you would change, and the three things you would fix first. Do not tell me it is ready if it is not.

***

# Notes and feedback for Emmanuel

Things I decided for you, and why. Push back on any of them.

• Header without a logo mark. You said no logo, so the wordmark is set in the display serif and carries the identity alone. That is a stronger look at this stage than a rushed mark, and it removes a blocker between you and launch. When you do draw a mark, only the header and footer change.

• The hero is the product, running. Every proposal tool markets itself with a screenshot of an editor. The thing your buyer actually wants to feel is a client signing and paying. So the hero performs that, once, using your real components. It also quietly proves the product works, which no screenshot does.

• I killed the fake social proof. There is a proof strip in the architecture because you will need it in about six weeks, but it ships hidden behind a flag with an honest line in the meantime. Fake logos are the fastest way to lose a designer audience, and your audience is designers.

• Pricing numbers are proposed, not verified. NGN 18,000 and USD 19 for Pro is a defensible entry point against the international tools, which sit far higher, while staying reachable for a Lagos freelancer. But it is your market and your margin. The prompt forces the numbers into one config file so changing your mind is one edit, not a hunt through JSX.

• The line about not taking a percentage of payments is your sharpest weapon. Several competitors clip a fee on top of the processor. Keeping that line prominent on the pricing section is worth more than another feature bullet.

• Legal honesty on signatures is deliberate and it is not weakness. The product pack already tells Claude Code not to overstate what the signature guarantees, so the landing page has to match. Overclaiming on the marketing site and disclaiming in the product is how trust breaks. The FAQ answer is written to be reassuring and accurate at the same time.

• Naira first, dollars fluently. The currency toggle, the Paystack mention in the hero subline, and the footer line about Lagos all do the same job: a Nigerian visitor sees themselves immediately, and an international visitor sees a serious product rather than a local one. That is a positioning choice, not a decoration.

• The comparison section names categories, not companies. It reads more confident, it ages better, and it avoids a trademark headache on a page you want to run ads to.

What I still need from you before this is fully loaded:

1. The product name. Everything is tokenised as `{{PRODUCT_NAME}}` so it is one find and replace, but the wordmark treatment in the header depends on how long the name is.
2. Final pricing numbers, or a yes to the proposed ones.
3. A real published demo proposal URL for the `See a live proposal` button. It should be your best template, filled in for a fictional but plausible client, with the pricing toggles active. That page will convert harder than any section on this landing page.
4. Whether you want a waitlist and email capture at all, or a straight sign up. Right now the deck assumes straight sign up with email capture microcopy held in reserve.

Run order suggestion: L0, then L1, then L2, then L4, then L3, then L5, then L6. Pricing before the hero demo, because the hero pulls the real pricing components and you want them settled first.
