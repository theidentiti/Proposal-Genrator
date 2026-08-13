#!/usr/bin/env node
// Seeds a demo user + a handful of proposals in different statuses,
// against whatever project NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_
// ROLE_KEY point at (.env.local) -- there's no local Supabase instance
// in this project (no Docker in this environment when it was built), so
// this seeds the linked remote project directly. Safe to re-run: it
// deletes its own previously-seeded demo user (by email) first.
//
// Usage: node scripts/seed.mjs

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

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "DemoPassword123!";

function cover(headline, subhead) {
  return {
    id: crypto.randomUUID(),
    type: "cover",
    schemaVersion: 1,
    settings: { headline, subhead, background: { type: "color", value: "#111827" } },
  };
}

function pricingTable(items) {
  return {
    id: crypto.randomUUID(),
    type: "pricing_table",
    schemaVersion: 1,
    settings: {
      lineItems: items.map(([name, unitPriceMinor]) => ({
        id: crypto.randomUUID(),
        name,
        quantity: 1,
        unitPriceMinor,
        optional: false,
        includedByDefault: true,
      })),
      taxRatePercent: 0,
    },
  };
}

function signatureBlock() {
  return {
    id: crypto.randomUUID(),
    type: "signature",
    schemaVersion: 1,
    settings: { consentText: "By signing below, I agree to the terms outlined in this proposal." },
  };
}

function total(items) {
  return items.reduce((sum, [, price]) => sum + price, 0);
}

async function main() {
  console.log(`Seeding against ${SUPABASE_URL}...`);

  // Clean up any previous run's demo user first (cascades to their
  // proposals via the FK), so this script is safe to re-run.
  const { data: existingUsers } = await admin.auth.admin.listUsers();
  const existing = existingUsers?.users.find((u) => u.email === DEMO_EMAIL);
  if (existing) {
    console.log("Removing previous demo user...");
    await admin.auth.admin.deleteUser(existing.id);
  }

  console.log("Creating demo user...");
  const { data: userData, error: userError } = await admin.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
  });
  if (userError || !userData.user) {
    console.error("Failed to create demo user:", userError?.message);
    process.exit(1);
  }
  const ownerId = userData.user.id;

  const designItems = [
    ["Brand strategy", 150000],
    ["Website design", 350000],
  ];

  const proposals = [
    {
      title: "Acme Co -- Website Redesign (draft)",
      client_name: "Acme Co",
      client_email: "client@acme.example",
      status: "draft",
      published_at: null,
      content: [cover("Website Redesign Proposal", "Prepared for Acme Co"), pricingTable(designItems)],
    },
    {
      title: "Globex -- Brand Refresh (sent)",
      client_name: "Globex Corp",
      client_email: "client@globex.example",
      status: "sent",
      published_at: new Date().toISOString(),
      content: [cover("Brand Refresh Proposal", "Prepared for Globex Corp"), pricingTable(designItems), signatureBlock()],
    },
    {
      title: "Initech -- Marketing Site (viewed)",
      client_name: "Initech",
      client_email: "client@initech.example",
      status: "viewed",
      published_at: new Date().toISOString(),
      content: [cover("Marketing Site Proposal", "Prepared for Initech"), pricingTable(designItems), signatureBlock()],
    },
  ];

  for (const p of proposals) {
    const totalMinor = total(designItems);
    const { error } = await admin.from("proposals").insert({
      owner_id: ownerId,
      title: p.title,
      client_name: p.client_name,
      client_email: p.client_email,
      content: p.content,
      currency: "USD",
      total_amount_minor: totalMinor,
      status: p.status,
      published_at: p.published_at,
    });
    if (error) {
      console.error(`Failed to create "${p.title}":`, error.message);
    } else {
      console.log(`Created proposal: ${p.title}`);
    }
  }

  console.log("\nDone. Sign in with:");
  console.log(`  email:    ${DEMO_EMAIL}`);
  console.log(`  password: ${DEMO_PASSWORD}`);
}

main();
