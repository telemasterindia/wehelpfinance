// POST /api/admin/lead-notifications — administrator retry of lead emails.
// Authorization: Bearer LEAD_ADMIN_SECRET (32+ characters; the route is off
// when the variable is not set). Body:
//   { "lead_id": "<uuid>" }  resend this lead's notification now, even if
//                            its automatic attempts are used up (never if
//                            Web3Forms already accepted it)
//   { "run_queue": true }    run the retry queue now
// Works only with LEAD_EMAIL_MODE=server. Responses carry no lead data.
// The same can be done in the Supabase SQL editor (docs/lead-database.md).

import { NextResponse } from "next/server";
import { deliverLeadNotification, processNotificationQueue } from "@/lib/leads/notification";
import { bearerMatches, notifyDeps, serverEmailMode } from "@/lib/leads/serverEmail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.LEAD_ADMIN_SECRET, 32)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (serverEmailMode() !== "server") {
    return NextResponse.json({ ok: false, code: "browser_email_mode" }, { status: 409 });
  }
  let b: Record<string, unknown> = {};
  try {
    b = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, code: "invalid_request" }, { status: 400 });
  }
  if (b.run_queue === true) {
    const result = await processNotificationQueue(notifyDeps(), 50);
    return NextResponse.json({ ok: true, ...result });
  }
  const leadId = typeof b.lead_id === "string" ? b.lead_id.toLowerCase() : "";
  if (!UUID_RE.test(leadId)) return NextResponse.json({ ok: false, code: "invalid_request" }, { status: 400 });
  const outcome = await deliverLeadNotification(leadId, notifyDeps(), "admin", { force: true, quickRetries: [] });
  return NextResponse.json({ ok: outcome === "accepted", outcome });
}
