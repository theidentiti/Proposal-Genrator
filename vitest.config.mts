import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
    },
  },
  test: {
    // Integration tests need a live server + the real linked Supabase
    // project (no local Supabase instance in this project -- see
    // tests/integration/helpers.ts). Excluded from the default `npm
    // test` run so unit tests stay fast and dependency-free; run them
    // explicitly with `npm run test:integration`.
    exclude: ["**/node_modules/**", "tests/integration/**"],
  },
});
