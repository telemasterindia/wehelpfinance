// GET /api/cron/lead-notifications — retry queue for lead emails.
// Called by Vercel Cron (vercel.json) with Authorization: Bearer CRON_SECRET.
// • LEAD_EMAIL_MODE=server: sends every notification that is due (failed,
//   unconfirmed, or still pending a few minutes after the save), with the
//   backoff in notification.ts, and records each attempt.
// • Browser mode: sends nothing (Web3Forms would refuse this server), and
//   only reads the database once, which also keeps a free Supabase project
//   from looking inactive.
// The response carries counts only, never lead data.

import { NextResponse } from "next/server";
import { processNotificationQueue } from "@/lib/leads/notification";
import { bearerMatches, notifyDeps, serverEmailMode } from "@/lib/leads/serverEmail";
import { isStoreConfigured, pingDatabase } from "@/lib/leads/supabaseStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!isStoreConfigured()) return NextResponse.json({ ok: false, code: "storage_unconfigured" }, { status: 503 });
  const dbReachable = await pingDatabase();
  if (serverEmailMode() !== "server") {
    return NextResponse.json({ ok: dbReachable, email_mode: "browser", db_reachable: dbReachable });
  }
  try {
    const result = await processNotificationQueue(notifyDeps(), 25);
    console.log(`[lead-email-queue] claimed=${result.claimed} accepted=${result.accepted} not_accepted=${result.notAccepted}`);
    return NextResponse.json({ ok: true, email_mode: "server", ...result });
  } catch {
    console.error("[lead-email-queue-failed]");
    return NextResponse.json({ ok: false, code: "queue_failed" }, { status: 500 });
  }
}
