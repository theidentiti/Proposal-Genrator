// vitest doesn't load .env.local the way Next.js does -- load it by hand
// so the integration tests see NEXT_PUBLIC_SUPABASE_URL,
// SUPABASE_SERVICE_ROLE_KEY, STRIPE_WEBHOOK_SECRET, etc.
import { readFileSync } from "node:fs";
import path from "node:path";

try {
  const content = readFileSync(path.resolve(import.meta.dirname, "../../.env.local"), "utf8");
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
