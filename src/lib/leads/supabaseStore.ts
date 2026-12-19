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
      r = await call("rpc/submit_lead", { p: row });
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      return { status: "error", code: aborted ? "db_timeout" : "db_unreachable" };
    }
    if (!r.ok) {
      // 400 from a CHECK constraint means the row broke a database rule.
      return { status: "error", code: r.status === 400 ? "db_rejected_row" : `db_http_${r.status}` };
    }
    const out = r.json as { status?: string; possible_duplicate?: boolean } | null;
    if (out?.status === "inserted" || out?.status === "existing") {
      return { status: out.status, possibleDuplicate: out.possible_duplicate === true };
    }
    if (out?.status === "rate_limited") return { status: "rate_limited" };
    return { status: "error", code: "db_unexpected_response" };
  },

  async recordFailure(f) {
    await call("lead_save_failures", { ...f, backup_email: "unknown" }, "return=minimal");
  },
};

/** Record whether the notification email (or, for a failed save, the
 *  backup email) went out. Returns false when nothing was updated. */
export async function recordEmailResult(
  leadId: string,
  kind: "notification" | "backup",
  status: "sent" | "failed",
): Promise<boolean> {
  try {
    if (kind === "notification") {
      const r = await call("rpc/set_lead_notification", { p_lead_id: leadId, p_status: status });
      return r.ok && r.json === true;
    }
    const cfg = config();
    if (!cfg) return false;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      apikey: cfg.key,
      Prefer: "return=minimal",
    };
    if (cfg.key.startsWith("eyJ")) headers.Authorization = `Bearer ${cfg.key}`;
    const res = await fetch(
      `${cfg.url}/rest/v1/lead_save_failures?lead_id=eq.${encodeURIComponent(leadId)}&resolved_at=is.null`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify({ backup_email: status }),
        cache: "no-store",
      },
    );
    if (!res.ok) return false;
    const rows = (await res.json().catch(() => [])) as unknown[];
    if (Array.isArray(rows) && rows.length > 0) return true;
    // The browser never reached the server on its first try (or the server
    // could not record it), so there is no failure row yet. Add one so the
    // backup-only lead still shows in lead_attention.
    const ins = await call(
      "lead_save_failures",
      {
        lead_id: leadId,
        error_code: "reported_by_browser",
        environment: process.env.VERCEL_ENV || "development",
        backup_email: status,
      },
      "return=minimal",
    );
    return ins.ok;
  } catch {
    return false;
  }
}
