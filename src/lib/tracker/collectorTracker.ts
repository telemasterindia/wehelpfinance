// src/lib/tracker/collectorTracker.ts
//
// Collector Tracker — data model, local storage and rule checks (Dec 2026).
// One record per collector, plus the calls they made and the letters you
// mailed them. Everything is kept in the visitor's own browser
// (localStorage); nothing is sent to WeHelpFinance.
//
// Automatic flags are educational prompts based on federal rules
// (FDCPA / Regulation F), not legal conclusions:
//   • calls before 8 a.m. or after 9 p.m. (15 U.S.C. § 1692c(a)(1))
//   • more than 7 calls in 7 consecutive days about one debt
//     (12 C.F.R. § 1006.14(b)(2)(i)(A), presumption of harassment)
//   • calls after a stop-contact letter was delivered (§ 1692c(c))
//   • validation window: 30 days after the first notice (§ 1692g)

export const STORAGE_KEY = "whf-collector-tracker-v1";

export type CollectorKind = "collector" | "buyer" | "creditor" | "law-firm";

export const KIND_LABELS: Record<CollectorKind, string> = {
  collector: "Collection agency",
  buyer: "Debt buyer",
  creditor: "Original creditor (bank, card company, lender)",
  "law-firm": "Collection law firm",
};

export interface Collector {
  id: string;
  name: string;
  kind: CollectorKind;
  phone: string;
  address: string;
  accountRef: string;
  amount: string;
  originalCreditor: string;
  firstNoticeDate: string; // YYYY-MM-DD
  notes: string;
}

export const CALL_ISSUES = [
  { value: "threat", label: "Threatened me (arrest, jail, lawsuit they didn't file)" },
  { value: "abusive", label: "Rude, abusive or obscene language" },
  { value: "third-party", label: "Talked about my debt with family, a neighbor or my employer" },
  { value: "work", label: "Called me at work after I said not to" },
  { value: "lied", label: "Lied about the amount or who they are" },
  { value: "no-id", label: "Didn't say they were a debt collector" },
] as const;

export interface CallRecord {
  id: string;
  collectorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM, 24h
  answered: boolean;
  issues: string[];
  notes: string;
}

export const MAIL_TYPES = [
  { value: "debt-validation", label: "Debt validation letter" },
  { value: "collection-dispute", label: "Collection dispute letter" },
  { value: "stop-contact", label: "Stop-contact letter" },
  { value: "judgment-proof", label: "Judgment-proof letter" },
  { value: "stop-robocalls", label: "Stop-robocalls letter" },
  { value: "hardship", label: "Hardship letter" },
  { value: "settlement-offer", label: "Settlement offer letter" },
  { value: "other", label: "Other letter" },
] as const;

export interface MailRecord {
  id: string;
  collectorId: string;
  type: string;
  sentDate: string;
  method: "certified" | "first-class" | "email" | "other";
  tracking: string;
  deliveredDate: string;
  replyDate: string;
  notes: string;
}

export const METHOD_LABELS: Record<MailRecord["method"], string> = {
  certified: "Certified mail",
  "first-class": "Regular mail",
  email: "Email",
  other: "Other",
};

export interface TrackerData {
  version: 1;
  collectors: Collector[];
  calls: CallRecord[];
  mail: MailRecord[];
}

export const emptyData = (): TrackerData => ({ version: 1, collectors: [], calls: [], mail: [] });

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function loadData(): TrackerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const d = JSON.parse(raw) as Partial<TrackerData>;
    return {
      version: 1,
      collectors: Array.isArray(d.collectors) ? d.collectors : [],
      calls: Array.isArray(d.calls) ? d.calls : [],
      mail: Array.isArray(d.mail) ? d.mail : [],
    };
  } catch {
    return emptyData();
  }
}

export function saveData(d: TrackerData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

// ─── Dates ──────────────────────────────────────────────────────────────────

/** Today as YYYY-MM-DD in the visitor's local time zone. */
export function todayISO(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Day number for a YYYY-MM-DD string (UTC-safe, no time zone drift). */
export function dayNum(iso: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return NaN;
  const [y, m, d] = iso.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function addDays(iso: string, n: number): string {
  const t = dayNum(iso);
  if (Number.isNaN(t)) return "";
  return new Date((t + n) * 86_400_000).toISOString().slice(0, 10);
}

export function prettyDate(iso: string): string {
  const t = dayNum(iso);
  if (Number.isNaN(t)) return "";
  return new Date(t * 86_400_000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function prettyTime(hhmm: string): string {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return "";
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "a.m." : "p.m."}`;
}

// ─── Rule checks ────────────────────────────────────────────────────────────

export interface CallFlag {
  code: "hours" | "seven" | "after-stop" | "issue";
  text: string;
}

/** True when the collector is covered by the FDCPA's collector rules. */
export const isFdcpaCollector = (c?: Collector) => !!c && c.kind !== "creditor";

export function flagsForCall(call: CallRecord, data: TrackerData): CallFlag[] {
  const c = data.collectors.find((x) => x.id === call.collectorId);
  const flags: CallFlag[] = [];
  const fdcpa = isFdcpaCollector(c);

  if (fdcpa && /^\d{2}:\d{2}$/.test(call.time)) {
    const [h, m] = call.time.split(":").map(Number);
    const mins = h * 60 + m;
    if (mins < 8 * 60 || mins > 21 * 60) flags.push({ code: "hours", text: "Call before 8 a.m. or after 9 p.m." });
  }

  if (fdcpa) {
    const d = dayNum(call.date);
    const same = data.calls.filter((x) => x.collectorId === call.collectorId && !Number.isNaN(dayNum(x.date)));
    // Is this call the 8th (or later) within some 7-day window ending on it?
    const inWindow = same.filter((x) => {
      const xd = dayNum(x.date);
      if (xd < d - 6 || xd > d) return false;
      if (xd < d) return true;
      return (x.time || "") <= (call.time || "") && (x.time !== call.time || x.id <= call.id);
    });
    if (inWindow.length > 7) flags.push({ code: "seven", text: `Call #${inWindow.length} in 7 days` });
  }

  if (fdcpa) {
    const stop = data.mail.filter(
      (m) => m.collectorId === call.collectorId && (m.type === "stop-contact" || m.type === "judgment-proof") && m.deliveredDate,
    );
    if (stop.some((m) => dayNum(m.deliveredDate) < dayNum(call.date))) {
      flags.push({ code: "after-stop", text: "Called after your stop-contact letter was delivered" });
    }
  }

  for (const v of call.issues) {
    const lbl = CALL_ISSUES.find((i) => i.value === v)?.label;
    if (lbl) flags.push({ code: "issue", text: lbl });
  }
  return flags;
}

export interface ValidationWindow {
  deadline: string;
  daysLeft: number;
  sent: boolean;
}

export function validationWindow(c: Collector, data: TrackerData): ValidationWindow | null {
  if (!isFdcpaCollector(c) || !c.firstNoticeDate) return null;
  const deadline = addDays(c.firstNoticeDate, 30);
  if (!deadline) return null;
  const sent = data.mail.some(
    (m) => m.collectorId === c.id && (m.type === "debt-validation" || m.type === "collection-dispute") && !!m.sentDate,
  );
  return { deadline, daysLeft: dayNum(deadline) - dayNum(todayISO()), sent };
}

// ─── Export ─────────────────────────────────────────────────────────────────

const csvCell = (v: string | number | boolean) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCSV(data: TrackerData): string {
  const name = (id: string) => data.collectors.find((c) => c.id === id)?.name ?? "";
  const rows: (string | number | boolean)[][] = [
    ["Record", "Collector", "Date", "Time", "Detail", "Tracking", "Delivered", "Possible issues", "Notes"],
  ];
  for (const c of data.collectors) {
    rows.push(["Collector", c.name, c.firstNoticeDate, "", `${KIND_LABELS[c.kind]}; phone ${c.phone}; acct ${c.accountRef}; amount ${c.amount}; original creditor ${c.originalCreditor}; address ${c.address.replace(/\n/g, ", ")}`, "", "", "", c.notes]);
  }
  for (const call of [...data.calls].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))) {
    rows.push(["Call", name(call.collectorId), call.date, call.time, call.answered ? "Answered" : "Missed / voicemail", "", "", flagsForCall(call, data).map((f) => f.text).join("; "), call.notes]);
  }
  for (const m of data.mail) {
    const t = MAIL_TYPES.find((x) => x.value === m.type)?.label ?? m.type;
    rows.push(["Letter", name(m.collectorId), m.sentDate, "", `${t} (${METHOD_LABELS[m.method]})${m.replyDate ? `; reply ${m.replyDate}` : ""}`, m.tracking, m.deliveredDate, "", m.notes]);
  }
  return rows.map((r) => r.map(csvCell).join(",")).join("\n");
}
