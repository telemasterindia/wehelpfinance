// POST /api/leads — save one lead to Supabase before anything else happens.
// See src/lib/leads/serverLead.ts for the rules. Responses never echo
// submitted data; logs carry only lead_id, form_id and an error code.
//
// With LEAD_EMAIL_MODE=server, this server also sends the email:
// • saved lead: the notification goes out AFTER the response (next/server
//   `after`), so a visitor who closes the tab doesn't stop it. If it fails,
//   the retry queue (/api/cron/lead-notifications) tries again.
// • failed save: the DATABASE_SAVE_FAILED backup goes out BEFORE the
//   response; the browser sends its own copy only if this one wasn't accepted.

import { NextResponse, after } from "next/server";
import { processLeadSubmission } from "@/lib/leads/serverLead";
import { isStoreConfigured, supabaseLeadStore } from "@/lib/leads/supabaseStore";
import { deliverLeadNotification } from "@/lib/leads/notification";
import { notifyDeps, sendFromServer, serverEmailMode } from "@/lib/leads/serverEmail";
import { MAX_BODY_BYTES, clientIp, environmentName, rateLimited, sameOrigin } from "@/lib/leads/requestGuard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!sameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return NextResponse.json({ ok: false, saved: false, code: "invalid_request" }, { status: 403, headers: NO_STORE });
  }
  if (rateLimited(clientIp(request.headers))) {
    return NextResponse.json({ ok: false, saved: false, code: "rate_limited" }, { status: 429, headers: NO_STORE });
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, saved: false, code: "invalid_request" }, { status: 413, headers: NO_STORE });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, saved: false, code: "invalid_request" }, { status: 400, headers: NO_STORE });
  }

  const emailMode = serverEmailMode();
  const res = await processLeadSubmission(
    body,
    environmentName(),
    isStoreConfigured() ? supabaseLeadStore : null,
    (line) => console.error(line),
    { emailMode, sendEmail: sendFromServer },
  );

  if (emailMode === "server" && res.body.saved === true && typeof res.body.lead_id === "string") {
    const leadId = res.body.lead_id;
    after(async () => {
      await deliverLeadNotification(leadId, notifyDeps(), "server");
    });
  }
  return NextResponse.json(res.body, { status: res.httpStatus, headers: NO_STORE });
}
