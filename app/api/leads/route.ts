// POST /api/leads — save one lead to Supabase before anything else happens.
// See src/lib/leads/serverLead.ts for the rules. Responses never echo
// submitted data; logs carry only lead_id, form_id and an error code.

import { NextResponse } from "next/server";
import { processLeadSubmission } from "@/lib/leads/serverLead";
import { isStoreConfigured, supabaseLeadStore } from "@/lib/leads/supabaseStore";
import { MAX_BODY_BYTES, clientIp, environmentName, rateLimited, sameOrigin } from "@/lib/leads/requestGuard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

  const res = await processLeadSubmission(
    body,
    environmentName(),
    isStoreConfigured() ? supabaseLeadStore : null,
    (line) => console.error(line),
  );
  return NextResponse.json(res.body, { status: res.httpStatus, headers: NO_STORE });
}
