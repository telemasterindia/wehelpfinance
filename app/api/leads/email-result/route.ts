// POST /api/leads/email-result — the browser reports what happened to the
// Web3Forms email it sent (browser email mode, or a browser backup copy):
// for a saved lead (kind "notification") or, when the save failed, for the
// DATABASE_SAVE_FAILED backup email (kind "backup").
// Body: { lead_id, kind, status }. No contact data is accepted here.
// status: accepted | failed | rate_limited | unconfirmed ("sent" is read
// as accepted, for pages loaded before this change).

import { NextResponse } from "next/server";
import { recordEmailResult } from "@/lib/leads/supabaseStore";
import type { EmailOutcome } from "@/lib/leads/notification";
import { MAX_BODY_BYTES, clientIp, rateLimited, sameOrigin } from "@/lib/leads/requestGuard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const OUTCOMES: EmailOutcome[] = ["accepted", "failed", "rate_limited", "unconfirmed"];

export async function POST(request: Request) {
  if (!sameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  if (rateLimited(clientIp(request.headers), "email_result")) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return NextResponse.json({ ok: false }, { status: 413 });
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const leadId = typeof b.lead_id === "string" ? b.lead_id.toLowerCase() : "";
  const kind = b.kind === "backup" ? "backup" : b.kind === "notification" ? "notification" : null;
  const raw_status = b.status === "sent" ? "accepted" : b.status;
  const status = OUTCOMES.includes(raw_status as EmailOutcome) ? (raw_status as EmailOutcome) : null;
  if (!UUID_RE.test(leadId) || !kind || !status) return NextResponse.json({ ok: false }, { status: 400 });

  const updated = await recordEmailResult(leadId, kind, status);
  if (!updated) console.error(`[lead-email-result-not-recorded] lead_id=${leadId} kind=${kind} status=${status}`);
  return NextResponse.json({ ok: updated }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
