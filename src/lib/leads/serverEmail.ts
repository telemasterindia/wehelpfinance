// src/lib/leads/serverEmail.ts
//
// SERVER ONLY. Wiring for server-side lead emails.
//
// Environment variables (Vercel, never committed):
//   LEAD_EMAIL_MODE        "server" turns server-side sending on. Anything
//                          else (or unset) keeps the browser sending, as
//                          today. Switch it on only after Web3Forms accepts
//                          requests from this server (docs/lead-database.md).
//   WEB3FORMS_ACCESS_KEY   optional; the server's copy of the access key.
//                          Falls back to NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
//                          which is already public in the page.
//   CRON_SECRET            protects /api/cron/lead-notifications (Vercel
//                          sends it automatically to its own cron calls).
//   LEAD_ADMIN_SECRET      protects /api/admin/lead-notifications (32+ chars).

import { emailModeFromEnv, sendWeb3Forms, type NotifyDeps } from "./notification";
import { supabaseNotificationStore } from "./supabaseStore";
import { environmentName } from "./requestGuard";

if (typeof window !== "undefined") {
  throw new Error("serverEmail is server-only");
}

const FALLBACK_KEY = "19b473ef-4a3d-4d3e-807d-82ed6bb3be99";

export function serverEmailMode(): "server" | "browser" {
  return emailModeFromEnv(process.env.LEAD_EMAIL_MODE);
}

export function serverAccessKey(): string {
  return (
    process.env.WEB3FORMS_ACCESS_KEY?.trim() ||
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() ||
    FALLBACK_KEY
  );
}

export function sendFromServer(payload: Record<string, string>) {
  return sendWeb3Forms(payload, { accessKey: serverAccessKey() });
}

export function notifyDeps(): NotifyDeps {
  return {
    store: supabaseNotificationStore,
    send: sendFromServer,
    environment: environmentName(),
    log: (line) => console.log(line),
  };
}

/** Constant-time compare of a "Bearer <secret>" header. */
export function bearerMatches(header: string | null, secret: string | undefined, minLength = 16): boolean {
  if (!secret || secret.length < minLength || !header) return false;
  const expected = `Bearer ${secret}`;
  if (header.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= header.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
