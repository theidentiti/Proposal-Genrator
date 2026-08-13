import { defineConfig } from "vitest/config";
import path from "node:path";

// Separate from vitest.config.ts on purpose: these tests hit a real
// running server (npm run dev / npm run start) and the real linked
// Supabase project. Run with `npm run test:integration`, server already
// running in another terminal. See tests/integration/helpers.ts.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
    },
  },
  test: {
    include: ["tests/integration/**/*.test.ts"],
    setupFiles: ["tests/integration/setup.ts"],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
