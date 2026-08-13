import "server-only";
import puppeteer from "puppeteer";

// Renders the dedicated print route (app/p/[slug]/print) to a PDF buffer
// using a real headless browser, so the PDF matches the web page instead
// of being a second design -- per Prompt 11.
//
// Uses the full `puppeteer` package (bundles its own Chrome) rather than
// `puppeteer-core` + a system browser -- simplest correct choice for a
// traditional Node server. NOT verified against a serverless deployment
// target (Vercel functions, etc): bundling a full Chrome download is a
// well-known pain point there, and the common fix is swapping to
// `puppeteer-core` + `@sparticuz/chromium`. Revisit this when deployment
// is actually decided (Prompt 12) -- don't assume this works unchanged
// on Vercel.
export async function renderProposalPdf(slug: string): Promise<Buffer> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const browser = await puppeteer.launch({ headless: true });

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
