import { cookies } from "next/headers";
import { NextResponse, after, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOwnerContact } from "@/lib/email/get-owner-contact";
import { sendNotificationEmail } from "@/lib/email/send-notification";
import { firstViewEmail } from "@/lib/email/templates/first-view";

// Records a proposal_view + proposal_events row, service-role only per
// CLAUDE.md rule 2 (a mutation reachable by an unauthenticated visitor
// goes through a server route handler using the service role key, never
// client code). This is a route handler rather than logic inside the
// page's Server Component specifically because it needs to read/set a
// cookie -- Server Components can read cookies but can't set them.
//
// "First load per session" is tracked with a plain session cookie (no
// Max-Age, so it expires when the browser session ends) scoped to this
// one proposal, not a database column -- avoids a schema change for
// something that's purely a client-side dedupe signal, not data anyone
// needs to query later.
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const cookieName = `pv_${slug}`;

  if (cookieStore.get(cookieName)) {
    return new NextResponse(null, { status: 204 });
  }

  const admin = createAdminClient();

  // Re-check visibility server-side with the service role (bypasses RLS,
  // but we apply the same public-visibility filter get_public_proposal()
  // uses) rather than trusting the client's claim that this slug is
  // live -- avoids recording views for draft/expired slugs.
  const { data: proposal, error: lookupError } = await admin
    .from("proposals")
    .select("id, status, owner_id, title, client_name")
    .eq("slug", slug)
    .not("published_at", "is", null)
    .not("status", "in", "(draft,archived,expired)")
    .maybeSingle();

  if (lookupError) {
    console.error(`view route: proposal lookup for "${slug}" failed:`, lookupError.message);
  }
  if (!proposal) {
    return new NextResponse(null, { status: 204 });
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0]?.trim() : null;
  const userAgent = request.headers.get("user-agent");
  const referrer = request.headers.get("referer");

  const { error: viewError } = await admin.from("proposal_views").insert({
    proposal_id: proposal.id,
    ip,
    user_agent: userAgent,
    referrer,
  });
  if (viewError) {
    console.error(`view route: insert proposal_views for "${slug}" failed:`, viewError.message);
  }

  const { error: eventError } = await admin.from("proposal_events").insert({
    proposal_id: proposal.id,
    event_type: "viewed",
  });
  if (eventError) {
    console.error(`view route: insert proposal_events for "${slug}" failed:`, eventError.message);
  }

  if (proposal.status === "sent") {
    const { error: statusError } = await admin
      .from("proposals")
      .update({ status: "viewed" })
      .eq("id", proposal.id);
    if (statusError) {
      console.error(`view route: status update for "${slug}" failed:`, statusError.message);
    } else {
      // First-view notification to the owner, scheduled with after() so
      // it runs post-response without holding up the visitor -- and,
      // unlike a bare fire-and-forget promise, is guaranteed to actually
      // run to completion on serverless platforms too.
      after(async () => {
        const owner = await getOwnerContact(proposal.owner_id);
        if (!owner || !owner.notifyOnView) return;
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
        const { subject, html } = firstViewEmail({
          proposalTitle: proposal.title,
          clientName: proposal.client_name,
          dashboardUrl: `${siteUrl}/dashboard`,
        });
        await sendNotificationEmail(
          { to: owner.email, subject, html },
          { proposalId: proposal.id, eventType: "first_view" },
        );
      });
    }
  }

  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(cookieName, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // No maxAge/expires -- session cookie, matches "first load per session".
  });
  return response;
}
