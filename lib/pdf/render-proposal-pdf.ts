import "server-only";

// Renders the dedicated print route (app/p/[slug]/print) to a PDF buffer
// using a real headless browser, so the PDF matches the web page instead
// of being a second design -- per Prompt 11.
//
// Two different browsers depending on environment:
// - Local dev: the full `puppeteer` package, which bundles its own Chrome
//   download -- simplest correct choice for a persistent local server.
// - Vercel (`process.env.VERCEL` is set on every Vercel deployment):
//   `puppeteer-core` + `@sparticuz/chromium`, a Chromium build made for
//   read-only serverless filesystems. This is the fix `puppeteer` alone
//   needed here -- its locally-downloaded Chrome binary doesn't exist in
//   the deployed function at all, so launching it there would just fail.
// Pattern confirmed against @sparticuz/chromium's own README this session
// (chromium.args / chromium.executablePath() / chromium.headless), but
// NOT yet live-verified against an actual Vercel deployment -- there
// wasn't one to test against. Verify PDF export for real on first deploy.
// No shared return-type annotation: puppeteer bundles its own nested copy
// of puppeteer-core, so its Browser class and the top-level puppeteer-core
// package's Browser class are structurally identical but nominally
// different types to TypeScript. Letting each branch infer its own type
// (both expose the same newPage()/close() shape renderProposalPdf uses)
// is simpler than reconciling them.
async function launchBrowser() {
  if (process.env.VERCEL) {
    const [{ default: chromium }, { default: puppeteerCore }] = await Promise.all([
      import("@sparticuz/chromium"),
      import("puppeteer-core"),
    ]);
    return puppeteerCore.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });
  }

  const { default: puppeteer } = await import("puppeteer");
  return puppeteer.launch({ headless: true });
}

export async function renderProposalPdf(slug: string): Promise<Buffer> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();
    await page.goto(`${siteUrl}/p/${slug}/print`, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({
      format: "a4",
      printBackground: true,
      margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
