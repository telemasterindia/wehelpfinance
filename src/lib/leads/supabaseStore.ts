// src/lib/leads/supabaseStore.ts
//
// SERVER ONLY. Talks to the WeHelpFinance Supabase project through its REST
// API with the service-role key. Imported only by app/api/leads/* route
// handlers. Never import this from a "use client" file.
//
// Required server environment variables (set in Vercel, never committed):
//   SUPABASE_URL                e.g. https://<project-ref>.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY   service_role (legacy JWT) or secret (sb_secret_…) key
// Neither name starts with NEXT_PUBLIC_, so Next.js never sends them to the
// browser. Responses and errors from Supabase are reduced to a short code
// before they reach logs; row data is never logged.

import type { LeadStore, StoreResult } from "./serverLead";
import type { ClaimedLead, EmailKind, EmailOutcome, NotificationStore } from "./notification";

const TIMEOUT_MS = 8000;

if (typeof window !== "undefined") {
  throw new Error("supabaseStore is server-only");
}

function config(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key || !/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(url)) return null;
  return { url, key };
}

async function call(path: string, body: unknown, prefer?: string): Promise<{ ok: boolean; status: number; json: unknown }> {
  const cfg = config();
  if (!cfg) return { ok: false, status: 0, json: null };
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: cfg.key,
  };
  // Legacy service_role keys are JWTs and also go in Authorization. New
  // sb_secret_ keys are sent in the apikey header only.
  if (cfg.key.startsWith("eyJ")) headers.Authorization = `Bearer ${cfg.key}`;
  if (prefer) headers.Prefer = prefer;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });
    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    return { ok: res.ok, status: res.status, json };
  } finally {
    clearTimeout(timer);
  }
}

export function isStoreConfigured(): boolean {
  return config() !== null;
}

export const supabaseLeadStore: LeadStore = {
  async submit(row): Promise<StoreResult> {
    let r;
    try {
      r = await call("rpc/whf_submit_lead", { p: row });
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      return { status: "error", code: aborted ? "db_timeout" : "db_unreachable" };
    }
    if (!r.ok) {
      // 400 from a CHECK constraint means the row broke a database rule.
      return { status: "error", code: r.status === 400 ? "db_rejected_row" : `db_http_${r.status}` };
    }
    const out = r.json as { status?: string; possible_duplicate?: boolean; notification_status?: string } | null;
    if (out?.status === "inserted" || out?.status === "existing") {
      return {
        status: out.status,
        possibleDuplicate: out.possible_duplicate === true,
        notificationStatus: typeof out.notification_status === "string" ? out.notification_status : undefined,
      };
    }
    if (out?.status === "rate_limited") return { status: "rate_limited" };
    return { status: "error", code: "db_unexpected_response" };
  },

  async recordFailure(f) {
    await call("whf_lead_save_failures", f, "return=minimal");
  },
};

/** Queue access for server-side notifications (see notification.ts). */
export const supabaseNotificationStore: NotificationStore = {
  async claim({ leadId, limit, force, environment }) {
    const r = await call("rpc/whf_claim_lead_notifications", {
      p_environment: environment,
      p_lead_id: leadId ?? null,
      p_limit: limit,
      p_force: force === true,
    });
    if (!r.ok || !Array.isArray(r.json)) throw new Error(`claim_failed_${r.status}`);
    return r.json as ClaimedLead[];
  },
  async recordAttempt(a) {
    const r = await call("rpc/whf_record_lead_notification_attempt", {
      p_lead_id: a.lead_id,
      p_kind: a.kind,
      p_channel: a.channel,
      p_outcome: a.outcome,
      p_http_status: a.http_status,
      p_code: a.code,
      p_message: a.message,
      p_retryable: a.retryable,
      p_release: a.release !== false,
    });
    return r.ok && r.json === true;
  },
};

/** The browser reports what happened to the email it sent. For a saved
 *  lead (kind "notification") this updates the lead; for a failed save
 *  (kind "backup") it updates, or adds, the whf_lead_save_failures row.
 *  Returns false when nothing was recorded. */
export async function recordEmailResult(
  leadId: string,
  kind: EmailKind,
  outcome: EmailOutcome,
): Promise<boolean> {
  try {
    return await supabaseNotificationStore.recordAttempt({
      lead_id: leadId,
      kind,
      channel: "browser",
      outcome,
      http_status: null,
      code: `browser_${outcome}`,
      message: "",
      retryable: outcome !== "accepted",
    });
  } catch {
    return false;
  }
}

/** A cheap read that also counts as activity for the Supabase project. */
export async function pingDatabase(): Promise<boolean> {
  try {
    const r = await call("rpc/whf_lead_db_ping", {});
    return r.ok;
  } catch {
    return false;
  }
}
