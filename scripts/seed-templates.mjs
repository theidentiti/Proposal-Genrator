#!/usr/bin/env node
// Seeds the shared "starter templates" library (public.templates rows with
// is_system = true) against whatever project NEXT_PUBLIC_SUPABASE_URL /
// SUPABASE_SERVICE_ROLE_KEY point at (.env.local) -- same convention as
// scripts/seed.mjs. Safe to re-run: it deletes all existing is_system rows
// first, then re-inserts the canonical set below.
//
// Usage: node scripts/seed-templates.mjs

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  try {
    const content = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of content.split("\n")) {
      const match = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
      if (match) {
        const [, key, rawValue] = match;
        const value = rawValue.replace(/^["']|["']$/g, "");
        if (!process.env[key]) process.env[key] = value;
      }
    }
  } catch {
    // .env.local not found -- assume env vars are already set some other way.
  }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.");
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function cover(headline, subhead, color) {
  return {
    id: crypto.randomUUID(),
    type: "cover",
    schemaVersion: 1,
    settings: { headline, subhead, background: { type: "color", value: color } },
  };
}

function richtext(paragraphs) {
  return {
    id: crypto.randomUUID(),
    type: "richtext",
    schemaVersion: 1,
    settings: { html: paragraphs.map((p) => `<p>${p}</p>`).join("") },
  };
}

function pricingTable(items) {
  return {
    id: crypto.randomUUID(),
    type: "pricing_table",
    schemaVersion: 1,
    settings: {
      lineItems: items.map(([name, description, unitPriceMinor]) => ({
        id: crypto.randomUUID(),
        name,
        description,
        quantity: 1,
        unitPriceMinor,
        optional: false,
        includedByDefault: true,
      })),
      taxRatePercent: 0,
    },
  };
}

function payment(mode, extra = {}) {
  return { id: crypto.randomUUID(), type: "payment", schemaVersion: 1, settings: { mode, ...extra } };
}

function signatureBlock() {
  return {
    id: crypto.randomUUID(),
    type: "signature",
    schemaVersion: 1,
    settings: { consentText: "By signing below, I agree to the terms outlined in this proposal." },
  };
}

const TEMPLATES = [
  {
    name: "Brand Identity",
    description: "A visual identity engagement -- logo, guidelines, and brand assets.",
    content: [
      cover("Brand Identity Proposal", "Prepared for [Client name]", "#7c3aed"),
      richtext([
        "This engagement covers everything needed to give [Client name] a cohesive visual identity: discovery, logo design, and a guidelines document your team can hand to any designer or vendor.",
        "We start with a short discovery phase to understand your audience and competitors, then move into logo concepts, refinement, and a final guidelines document covering colour, type, and usage rules.",
      ]),
      pricingTable([
        ["Brand strategy & discovery", "Audience research, positioning, and a creative brief.", 150000],
        ["Logo design", "Concept exploration through to final, delivered logo files.", 200000],
        ["Brand guidelines", "A reference document covering colour, type, and usage.", 100000],
      ]),
      payment("percentage_deposit", { depositPercent: 50 }),
      signatureBlock(),
    ],
  },
  {
    name: "Website Redesign",
    description: "A full website design and build, from sitemap to launch.",
    content: [
      cover("Website Redesign Proposal", "Prepared for [Client name]", "#2ebac6"),
      richtext([
        "This proposal covers a full redesign of [Client name]'s website: information architecture, UI design, and development through to launch.",
        "We'll start with a sitemap and wireframes, move into full visual design, then build and launch on your platform of choice.",
      ]),
      pricingTable([
        ["Discovery & sitemap", "Information architecture and page-level wireframes.", 150000],
        ["UI design", "Full visual design for every page in scope.", 350000],
        ["Development & launch", "Build, QA, and go-live.", 400000],
      ]),
      payment("percentage_deposit", { depositPercent: 50 }),
      signatureBlock(),
    ],
  },
  {
    name: "Marketing Retainer",
    description: "An ongoing monthly marketing retainer with a clear scope.",
    content: [
      cover("Marketing Retainer Proposal", "Prepared for [Client name]", "#d97706"),
      richtext([
        "This is a monthly retainer covering strategy, reporting, and content production for [Client name]. The scope below reflects one month, and renews automatically unless either side cancels.",
      ]),
      pricingTable([
        ["Strategy & reporting", "Monthly planning session and performance report.", 100000],
        ["Content production", "Ongoing content creation against the agreed plan.", 150000],
      ]),
      payment("full"),
      signatureBlock(),
    ],
  },
  {
    name: "Product Consulting",
    description: "A fixed-scope consulting engagement to help launch or improve a product.",
    content: [
      cover("Product Consulting Proposal", "Prepared for [Client name]", "#15803d"),
      richtext([
        "This engagement helps [Client name] audit, plan, and execute a product launch or improvement, with hands-on support through delivery.",
      ]),
      pricingTable([
        ["Product audit", "A structured review of the current product and gaps.", 120000],
        ["Strategy workshops", "Working sessions to align on scope and priorities.", 180000],
        ["Launch support", "Hands-on support through to launch.", 150000],
      ]),
      payment("percentage_deposit", { depositPercent: 50 }),
      signatureBlock(),
    ],
  },
];

async function main() {
  console.log(`Seeding starter templates against ${SUPABASE_URL}...`);

  const { error: deleteError } = await admin.from("templates").delete().eq("is_system", true);
  if (deleteError) {
    console.error("Failed to clear existing starter templates:", deleteError.message);
    process.exit(1);
  }

  for (const t of TEMPLATES) {
    const { error } = await admin.from("templates").insert({
      owner_id: null,
      name: t.name,
      description: t.description,
      content: t.content,
      is_system: true,
    });
    if (error) {
      console.error(`Failed to create "${t.name}":`, error.message);
    } else {
      console.log(`Created starter template: ${t.name}`);
    }
  }

  console.log("\nDone.");
}

main();
