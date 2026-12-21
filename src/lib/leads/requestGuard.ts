// src/lib/leads/requestGuard.ts
//
// SERVER ONLY. Cheap request checks shared by the /api/leads routes:
// same-origin only, small bodies only, and a per-instance rate limit.
//
// The rate limit keys on a one-way hash of the caller's IP, held in memory
// for at most 10 minutes. The IP itself is never stored or logged (Amit's
// Dec 20 decision: no IP storage). Because Vercel runs several instances,
// this is a first line only; the database also limits each email/phone to
// 5 leads per hour (whf_submit_lead). A Vercel Firewall rate-limit rule on
// /api/leads would add a global limit.

import { createHash } from "node:crypto";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
export const MAX_BODY_BYTES = 16 * 1024;

const hits = new Map<string, number[]>();

export function sameOrigin(origin: string | null, host: string | null): boolean {
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function rateLimited(ip: string | null, bucket: "submit" | "email_result" = "submit", now = Date.now()): boolean {
  const key = createHash("sha256").update(`whf-leads|${bucket}|${ip ?? "unknown"}`).digest("hex");
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, list] of hits) {
      if (list.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

export function clientIp(headers: Headers): string | null {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
}

export function environmentName(): string {
  const env = process.env.VERCEL_ENV;
  return env === "production" || env === "preview" ? env : "development";
}
