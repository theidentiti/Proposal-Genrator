import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These ship native/binary-loading code (a real Chrome binary, in
  // @sparticuz/chromium's case) that webpack shouldn't try to bundle --
  // required normally from node_modules at runtime instead. See
  // lib/pdf/render-proposal-pdf.ts for why both puppeteer and
  // puppeteer-core+@sparticuz/chromium are present (local dev vs Vercel).
  serverExternalPackages: ["puppeteer", "puppeteer-core", "@sparticuz/chromium"],
};

export default nextConfig;
