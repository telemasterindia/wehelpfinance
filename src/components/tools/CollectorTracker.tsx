// src/components/tools/CollectorTracker.tsx
//
// Collector Tracker: collectors + call log + letters/certified mail in one
// place. Saved only in this browser (localStorage). CSV download and print
// give the visitor a record to hand to legal aid or attach to a CFPB complaint.

"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AlertTriangle, Download, FileText, Pencil, Phone, Plus, Printer, Trash2, Mail, Building2 } from "lucide-react";
import {
  CALL_ISSUES,
  KIND_LABELS,
  MAIL_TYPES,
  METHOD_LABELS,
  emptyData,
  flagsForCall,
  isFdcpaCollector,
  loadData,
  newId,
  nowHHMM,
  prettyDate,
  prettyTime,
  saveData,
  toCSV,
  todayISO,
  validationWindow,
  type CallRecord,
  type Collector,
  type CollectorKind,
  type MailRecord,
  type TrackerData,
} from "@/lib/tracker/collectorTracker";
import { trackToolEvent } from "@/lib/calculators/track";

type Tab = "collectors" | "calls" | "mail";

const input =
  "w-full min-h-12 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const btnPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50";
const btnGhost =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-border px-5 text-base font-semibold text-foreground hover:border-primary";

const blankCollector = (): Collector => ({
  id: "", name: "", kind: "collector", phone: "", address: "", accountRef: "", amount: "", originalCreditor: "", firstNoticeDate: "", notes: "",
});
const blankCall = (collectorId = ""): CallRecord => ({
  id: "", collectorId, date: todayISO(), time: nowHHMM(), answered: true, issues: [], notes: "",
});
const blankMail = (collectorId = ""): MailRecord => ({
  id: "", collectorId, type: "debt-validation", sentDate: todayISO(), method: "certified", tracking: "", deliveredDate: "", replyDate: "", notes: "",
});

function Lbl({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-base font-medium text-foreground">{children}</label>;
}

export function CollectorTracker() {
  const [data, setData] = useState<TrackerData>(emptyData);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [tab, setTab] = useState<Tab>("collectors");
  const [cForm, setCForm] = useState<Collector | null>(null);
  const [callForm, setCallForm] = useState<CallRecord | null>(null);
  const [mailForm, setMailForm] = useState<MailRecord | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setData(loadData());
    setReady(true);
    trackToolEvent("calculator_viewed", { tool: "collector_tracker" });
  }, []);

  function commit(next: TrackerData) {
    setData(next);
    setSaveFailed(!saveData(next));
  }

  const name = (id: string) => data.collectors.find((c) => c.id === id)?.name ?? "Unknown";
  const callFlags = useMemo(() => new Map(data.calls.map((c) => [c.id, flagsForCall(c, data)])), [data]);
  const flaggedCalls = data.calls.filter((c) => (callFlags.get(c.id) ?? []).length > 0).length;

  // ── Collectors ──
  function saveCollector(c: Collector) {
    if (!c.name.trim()) return;
    const exists = data.collectors.some((x) => x.id === c.id);
    const rec = { ...c, id: c.id || newId() };
    commit({ ...data, collectors: exists ? data.collectors.map((x) => (x.id === c.id ? rec : x)) : [...data.collectors, rec] });
    setCForm(null);
  }
  function deleteCollector(id: string) {
    commit({
      ...data,
      collectors: data.collectors.filter((c) => c.id !== id),
      calls: data.calls.filter((c) => c.collectorId !== id),
      mail: data.mail.filter((m) => m.collectorId !== id),
    });
  }

  // ── Calls ──
  function saveCall(c: CallRecord) {
    if (!c.collectorId || !c.date) return;
    const exists = data.calls.some((x) => x.id === c.id);
    const rec = { ...c, id: c.id || newId() };
    commit({ ...data, calls: exists ? data.calls.map((x) => (x.id === c.id ? rec : x)) : [...data.calls, rec] });
    setCallForm(null);
  }

  // ── Mail ──
  function saveMail(m: MailRecord) {
    if (!m.collectorId || !m.sentDate) return;
    const exists = data.mail.some((x) => x.id === m.id);
    const rec = { ...m, id: m.id || newId() };
    commit({ ...data, mail: exists ? data.mail.map((x) => (x.id === m.id ? rec : x)) : [...data.mail, rec] });
    setMailForm(null);
  }

  function downloadCSV() {
    const blob = new Blob([toCSV(data)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `collector-tracker-${todayISO()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    trackToolEvent("report_download_clicked", { tool: "collector_tracker" });
  }

  const calls = [...data.calls].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const mail = [...data.mail].sort((a, b) => b.sentDate.localeCompare(a.sentDate));
  const noCollectors = data.collectors.length === 0;

  const TABS: { id: Tab; label: string; count: number; icon: typeof Phone }[] = [
    { id: "collectors", label: "Collectors", count: data.collectors.length, icon: Building2 },
    { id: "calls", label: "Call log", count: data.calls.length, icon: Phone },
    { id: "mail", label: "Letters & mail", count: data.mail.length, icon: Mail },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 print:hidden">
        {[
          ["Collectors", data.collectors.length],
          ["Calls logged", data.calls.length],
          ["Letters sent", data.mail.length],
          ["Calls with possible issues", flaggedCalls],
        ].map(([l, v], i) => (
          <div key={l} className={`rounded-2xl border-2 p-4 ${i === 3 && flaggedCalls ? "border-destructive/50 bg-destructive/5" : "border-border bg-card"}`}>
            <p className="font-display text-3xl text-foreground">{v}</p>
            <p className="text-sm text-muted-foreground">{l}</p>
          </div>
        ))}
      </div>

      {saveFailed && (
        <p role="alert" className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-base">
          Your browser didn&rsquo;t let us save. Your records will be lost when you close this page, so download a CSV copy.
        </p>
      )}

      {/* Tabs */}
      <div role="tablist" aria-label="Tracker sections" className="mt-6 flex flex-wrap gap-2 border-b border-border print:hidden">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px inline-flex min-h-12 items-center gap-2 rounded-t-xl border-2 border-b-0 px-4 text-base font-semibold ${
              tab === t.id ? "border-border bg-card text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="h-5 w-5" aria-hidden="true" />
            {t.label}
            <span className="rounded-full bg-muted px-2 text-sm">{t.count}</span>
          </button>
        ))}
      </div>

      <div className="pt-6 print:hidden">
        {!ready ? (
          <p className="text-muted-foreground">Loading your saved records…</p>
        ) : tab === "collectors" ? (
          <section aria-label="Collectors">
            {cForm ? (
              <CollectorForm value={cForm} onChange={setCForm} onSave={saveCollector} onCancel={() => setCForm(null)} />
            ) : (
              <button type="button" className={btnPrimary} onClick={() => setCForm(blankCollector())}>
                <Plus className="h-5 w-5" aria-hidden="true" /> Add a collector
              </button>
            )}
            {noCollectors && !cForm && (
              <p className="mt-4 text-lg text-muted-foreground">
                Start by adding each company that calls or writes to you about a debt. Copy the details from their letter.
              </p>
            )}
            <ul className="mt-6 grid gap-4">
              {data.collectors.map((c) => {
                const vw = validationWindow(c, data);
                const nCalls = data.calls.filter((x) => x.collectorId === c.id).length;
                const nFlag = data.calls.filter((x) => x.collectorId === c.id && (callFlags.get(x.id) ?? []).length).length;
                const nMail = data.mail.filter((x) => x.collectorId === c.id).length;
                return (
                  <li key={c.id} className="rounded-3xl border-2 border-border bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-2xl text-foreground">{c.name}</h3>
                        <p className="text-base text-muted-foreground">{KIND_LABELS[c.kind]}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" className={btnGhost} onClick={() => setCForm({ ...c })} aria-label={`Edit ${c.name}`}>
                          <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                        </button>
                        <DeleteButton label={`Delete ${c.name} and its records`} onConfirm={() => deleteCollector(c.id)} />
                      </div>
                    </div>
                    <dl className="mt-3 grid gap-x-6 gap-y-1 text-base sm:grid-cols-2">
                      {[
                        ["Phone", c.phone],
                        ["Account / reference", c.accountRef],
                        ["Amount they claim", c.amount && `$${c.amount.replace(/^\$/, "")}`],
                        ["Original creditor", c.originalCreditor],
                        ["First letter received", prettyDate(c.firstNoticeDate)],
                        ["Mailing address", c.address],
                      ]
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <div key={k} className="flex gap-2">
                            <dt className="text-muted-foreground">{k}:</dt>
                            <dd className="whitespace-pre-line text-foreground">{v}</dd>
                          </div>
                        ))}
                    </dl>
                    {vw && !vw.sent && (
                      <p className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-base ${vw.daysLeft >= 0 ? "bg-gold/20" : "bg-muted"}`}>
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                        {vw.daysLeft >= 0 ? (
                          <span>
                            Validation window: send a validation letter by <strong>{prettyDate(vw.deadline)}</strong> ({vw.daysLeft}{" "}
                            {vw.daysLeft === 1 ? "day" : "days"} left) so they must pause collection until they verify the debt.
                          </span>
                        ) : (
                          <span>The 30-day validation window ended {prettyDate(vw.deadline)}. You can still ask for verification.</span>
                        )}
                      </p>
                    )}
                    <p className="mt-3 text-base text-muted-foreground">
                      {nCalls} {nCalls === 1 ? "call" : "calls"}
                      {nFlag > 0 && <span className="font-semibold text-destructive"> ({nFlag} with possible issues)</span>} · {nMail}{" "}
                      {nMail === 1 ? "letter" : "letters"} sent
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className={btnGhost} onClick={() => { setTab("calls"); setCallForm(blankCall(c.id)); }}>
                        <Phone className="h-4 w-4" aria-hidden="true" /> Log a call
                      </button>
                      <button type="button" className={btnGhost} onClick={() => { setTab("mail"); setMailForm(blankMail(c.id)); }}>
                        <Mail className="h-4 w-4" aria-hidden="true" /> Log a letter
                      </button>
                      <Link href={`/financial-tools/multi-letter-builder`} className={btnGhost}>
                        <FileText className="h-4 w-4" aria-hidden="true" /> Write letters
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : tab === "calls" ? (
          <section aria-label="Call log">
            {noCollectors ? (
              <NeedCollector onAdd={() => { setTab("collectors"); setCForm(blankCollector()); }} />
            ) : callForm ? (
              <CallForm value={callForm} collectors={data.collectors} onChange={setCallForm} onSave={saveCall} onCancel={() => setCallForm(null)} />
            ) : (
              <button type="button" className={btnPrimary} onClick={() => setCallForm(blankCall(data.collectors[0]?.id))}>
                <Plus className="h-5 w-5" aria-hidden="true" /> Log a call
              </button>
            )}
            <ul className="mt-6 grid gap-3">
              {calls.map((c) => {
                const fl = callFlags.get(c.id) ?? [];
                return (
                  <li key={c.id} className={`rounded-2xl border-2 bg-card p-4 ${fl.length ? "border-destructive/50" : "border-border"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-lg font-semibold text-foreground">{name(c.collectorId)}</p>
                        <p className="text-base text-muted-foreground">
                          {prettyDate(c.date)} {prettyTime(c.time) && `at ${prettyTime(c.time)}`} · {c.answered ? "Answered" : "Missed / voicemail"}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" className={btnGhost} onClick={() => setCallForm({ ...c })} aria-label="Edit call">
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <DeleteButton label="Delete call" onConfirm={() => commit({ ...data, calls: data.calls.filter((x) => x.id !== c.id) })} />
                      </div>
                    </div>
                    {fl.length > 0 && (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {fl.map((f) => (
                          <li key={f.text} className="rounded-lg bg-destructive/10 px-2.5 py-1 text-sm font-medium text-destructive">
                            {f.text}
                          </li>
                        ))}
                      </ul>
                    )}
                    {c.notes && <p className="mt-2 whitespace-pre-line text-base text-foreground/90">{c.notes}</p>}
                  </li>
                );
              })}
            </ul>
            {data.calls.length > 0 && (
              <p className="mt-4 text-base text-muted-foreground">
                Automatic checks apply to collection agencies, debt buyers and collection law firms. Original creditors follow
                different rules. A flag is not a legal finding, but it is worth showing to legal aid or including in a{" "}
                <a href="https://www.consumerfinance.gov/complaint/" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                  CFPB complaint
                </a>
                .
              </p>
            )}
          </section>
        ) : (
          <section aria-label="Letters and mail">
            {noCollectors ? (
              <NeedCollector onAdd={() => { setTab("collectors"); setCForm(blankCollector()); }} />
            ) : mailForm ? (
              <MailForm value={mailForm} collectors={data.collectors} onChange={setMailForm} onSave={saveMail} onCancel={() => setMailForm(null)} />
            ) : (
              <button type="button" className={btnPrimary} onClick={() => setMailForm(blankMail(data.collectors[0]?.id))}>
                <Plus className="h-5 w-5" aria-hidden="true" /> Log a letter you sent
              </button>
            )}
            <ul className="mt-6 grid gap-3">
              {mail.map((m) => (
                <li key={m.id} className="rounded-2xl border-2 border-border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-lg font-semibold text-foreground">
                        {MAIL_TYPES.find((t) => t.value === m.type)?.label ?? m.type} → {name(m.collectorId)}
                      </p>
                      <p className="text-base text-muted-foreground">
                        Sent {prettyDate(m.sentDate)} by {METHOD_LABELS[m.method].toLowerCase()}
                        {m.tracking && <> · Tracking {m.tracking}</>}
                      </p>
                      <p className="text-base">
                        {m.deliveredDate ? (
                          <span className="font-semibold text-success">Delivered {prettyDate(m.deliveredDate)}</span>
                        ) : (
                          <span className="text-muted-foreground">Delivery not recorded yet</span>
                        )}
                        {m.replyDate && <span className="text-foreground"> · Reply received {prettyDate(m.replyDate)}</span>}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className={btnGhost} onClick={() => setMailForm({ ...m })} aria-label="Edit letter record">
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <DeleteButton label="Delete letter record" onConfirm={() => commit({ ...data, mail: data.mail.filter((x) => x.id !== m.id) })} />
                    </div>
                  </div>
                  {m.method === "certified" && m.tracking && (
                    <a
                      href={`https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(m.tracking.replace(/\s+/g, ""))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-base font-semibold text-primary underline"
                    >
                      Check delivery on USPS.com
                    </a>
                  )}
                  {m.notes && <p className="mt-2 whitespace-pre-line text-base text-foreground/90">{m.notes}</p>}
                </li>
              ))}
            </ul>
            {data.mail.length > 0 && (
              <p className="mt-4 text-base text-muted-foreground">
                Keep your certified mail receipts and the green return-receipt card (or electronic return receipt) with your copy of each letter.
              </p>
            )}
          </section>
        )}
      </div>

      {/* Actions */}
      {ready && (data.collectors.length > 0 || data.calls.length > 0) && (
        <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6 print:hidden">
          <button type="button" className={btnPrimary} onClick={downloadCSV}>
            <Download className="h-5 w-5" aria-hidden="true" /> Download CSV
          </button>
          <button type="button" className={btnGhost} onClick={() => { trackToolEvent("report_print_clicked", { tool: "collector_tracker" }); window.print(); }}>
            <Printer className="h-5 w-5" aria-hidden="true" /> Print full record
          </button>
          {confirmClear ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="text-base">Delete everything on this device?</span>
              <button type="button" className="inline-flex min-h-12 items-center rounded-xl bg-destructive px-4 font-semibold text-destructive-foreground" onClick={() => { commit(emptyData()); setConfirmClear(false); }}>
                Yes, delete all
              </button>
              <button type="button" className={btnGhost} onClick={() => setConfirmClear(false)}>Cancel</button>
            </span>
          ) : (
            <button type="button" className={btnGhost} onClick={() => setConfirmClear(true)}>
              <Trash2 className="h-5 w-5" aria-hidden="true" /> Delete all
            </button>
          )}
        </div>
      )}

      {ready && createPortal(<PrintRecord data={data} name={name} callFlags={callFlags} />, document.body)}
    </div>
  );
}

function NeedCollector({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border p-6 text-lg">
      <p>Add a collector first, then you can log calls and letters for it.</p>
      <button type="button" className={`${btnPrimary} mt-3`} onClick={onAdd}>
        <Plus className="h-5 w-5" aria-hidden="true" /> Add a collector
      </button>
    </div>
  );
}

function DeleteButton({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [ask, setAsk] = useState(false);
  if (ask)
    return (
      <span className="inline-flex gap-2">
        <button type="button" onClick={onConfirm} className="inline-flex min-h-12 items-center rounded-xl bg-destructive px-3 text-base font-semibold text-destructive-foreground">
          Delete
        </button>
        <button type="button" onClick={() => setAsk(false)} className={btnGhost}>Keep</button>
      </span>
    );
  return (
    <button type="button" className={btnGhost} onClick={() => setAsk(true)} aria-label={label}>
      <Trash2 className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function FormShell({ title, children, onSave, onCancel, canSave }: { title: string; children: ReactNode; onSave: () => void; onCancel: () => void; canSave: boolean }) {
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (canSave) onSave(); }}
      className="rounded-3xl border-2 border-primary/50 bg-card p-5 sm:p-6"
    >
      <h3 className="font-display text-2xl text-foreground">{title}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="submit" className={btnPrimary} disabled={!canSave}>Save</button>
        <button type="button" className={btnGhost} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function CollectorForm({ value: c, onChange, onSave, onCancel }: { value: Collector; onChange: (c: Collector) => void; onSave: (c: Collector) => void; onCancel: () => void }) {
  const set = (k: keyof Collector, v: string) => onChange({ ...c, [k]: v });
  return (
    <FormShell title={c.id ? "Edit collector" : "Add a collector"} onSave={() => onSave(c)} onCancel={onCancel} canSave={!!c.name.trim()}>
      <div>
        <Lbl htmlFor="ct-name">Company name *</Lbl>
        <input id="ct-name" className={input} value={c.name} onChange={(e) => set("name", e.target.value)} placeholder="As shown on their letter" />
      </div>
      <div>
        <Lbl htmlFor="ct-kind">Type of company</Lbl>
        <select id="ct-kind" className={input} value={c.kind} onChange={(e) => set("kind", e.target.value as CollectorKind)}>
          {(Object.keys(KIND_LABELS) as CollectorKind[]).map((k) => <option key={k} value={k}>{KIND_LABELS[k]}</option>)}
        </select>
      </div>
      <div>
        <Lbl htmlFor="ct-phone">Phone number they call from</Lbl>
        <input id="ct-phone" className={input} value={c.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" />
      </div>
      <div>
        <Lbl htmlFor="ct-acct">Account or reference number</Lbl>
        <input id="ct-acct" className={input} value={c.accountRef} onChange={(e) => set("accountRef", e.target.value)} />
      </div>
      <div>
        <Lbl htmlFor="ct-amt">Amount they say you owe ($)</Lbl>
        <input id="ct-amt" className={input} value={c.amount} onChange={(e) => set("amount", e.target.value)} inputMode="decimal" />
      </div>
      <div>
        <Lbl htmlFor="ct-orig">Original creditor</Lbl>
        <input id="ct-orig" className={input} value={c.originalCreditor} onChange={(e) => set("originalCreditor", e.target.value)} placeholder="The bank or store, if named" />
      </div>
      <div>
        <Lbl htmlFor="ct-first">Date of their first letter</Lbl>
        <input id="ct-first" type="date" className={input} value={c.firstNoticeDate} onChange={(e) => set("firstNoticeDate", e.target.value)} />
        <p className="mt-1 text-sm text-muted-foreground">Used to count your 30-day validation window.</p>
      </div>
      <div>
        <Lbl htmlFor="ct-addr">Mailing address</Lbl>
        <textarea id="ct-addr" rows={3} className={input} value={c.address} onChange={(e) => set("address", e.target.value)} placeholder={"Street\nCity, State ZIP"} />
      </div>
      <div className="sm:col-span-2">
        <Lbl htmlFor="ct-notes">Notes</Lbl>
        <textarea id="ct-notes" rows={2} className={input} value={c.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>
    </FormShell>
  );
}

function CallForm({ value: c, collectors, onChange, onSave, onCancel }: { value: CallRecord; collectors: Collector[]; onChange: (c: CallRecord) => void; onSave: (c: CallRecord) => void; onCancel: () => void }) {
  const col = collectors.find((x) => x.id === c.collectorId);
  return (
    <FormShell title={c.id ? "Edit call" : "Log a call"} onSave={() => onSave(c)} onCancel={onCancel} canSave={!!c.collectorId && !!c.date}>
      <div className="sm:col-span-2">
        <Lbl htmlFor="cl-col">Who called?</Lbl>
        <select id="cl-col" className={input} value={c.collectorId} onChange={(e) => onChange({ ...c, collectorId: e.target.value })}>
          {collectors.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      <div>
        <Lbl htmlFor="cl-date">Date</Lbl>
        <input id="cl-date" type="date" className={input} value={c.date} onChange={(e) => onChange({ ...c, date: e.target.value })} />
      </div>
      <div>
        <Lbl htmlFor="cl-time">Time</Lbl>
        <input id="cl-time" type="time" className={input} value={c.time} onChange={(e) => onChange({ ...c, time: e.target.value })} />
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 text-base font-medium text-foreground">Did you talk to them?</legend>
        <div className="flex flex-wrap gap-6">
          {[[true, "Yes, I answered"], [false, "No, missed call or voicemail"]].map(([v, l]) => (
            <label key={String(v)} className="flex min-h-12 items-center gap-2 text-base">
              <input type="radio" name="cl-ans" checked={c.answered === v} onChange={() => onChange({ ...c, answered: v as boolean })} className="h-5 w-5 accent-[var(--color-primary)]" />
              {l as string}
            </label>
          ))}
        </div>
      </fieldset>
      {isFdcpaCollector(col) && (
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-base font-medium text-foreground">Did any of these happen? (optional)</legend>
          <div className="grid gap-1">
            {CALL_ISSUES.map((i) => (
              <label key={i.value} className="flex min-h-11 cursor-pointer items-start gap-3 text-base">
                <input
                  type="checkbox"
                  checked={c.issues.includes(i.value)}
                  onChange={() => onChange({ ...c, issues: c.issues.includes(i.value) ? c.issues.filter((x) => x !== i.value) : [...c.issues, i.value] })}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-primary)]"
                />
                {i.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="sm:col-span-2">
        <Lbl htmlFor="cl-notes">What was said</Lbl>
        <textarea id="cl-notes" rows={3} className={input} value={c.notes} onChange={(e) => onChange({ ...c, notes: e.target.value })} placeholder="Caller's name, what they asked for, anything they threatened" />
      </div>
    </FormShell>
  );
}

function MailForm({ value: m, collectors, onChange, onSave, onCancel }: { value: MailRecord; collectors: Collector[]; onChange: (m: MailRecord) => void; onSave: (m: MailRecord) => void; onCancel: () => void }) {
  const set = <K extends keyof MailRecord>(k: K, v: MailRecord[K]) => onChange({ ...m, [k]: v });
  return (
    <FormShell title={m.id ? "Edit letter record" : "Log a letter you sent"} onSave={() => onSave(m)} onCancel={onCancel} canSave={!!m.collectorId && !!m.sentDate}>
      <div>
        <Lbl htmlFor="ml-col">Sent to</Lbl>
        <select id="ml-col" className={input} value={m.collectorId} onChange={(e) => set("collectorId", e.target.value)}>
          {collectors.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      <div>
        <Lbl htmlFor="ml-type">Which letter</Lbl>
        <select id="ml-type" className={input} value={m.type} onChange={(e) => set("type", e.target.value)}>
          {MAIL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>
      <div>
        <Lbl htmlFor="ml-sent">Date mailed</Lbl>
        <input id="ml-sent" type="date" className={input} value={m.sentDate} onChange={(e) => set("sentDate", e.target.value)} />
      </div>
      <div>
        <Lbl htmlFor="ml-method">How you sent it</Lbl>
        <select id="ml-method" className={input} value={m.method} onChange={(e) => set("method", e.target.value as MailRecord["method"])}>
          {(Object.keys(METHOD_LABELS) as MailRecord["method"][]).map((k) => <option key={k} value={k}>{METHOD_LABELS[k]}</option>)}
        </select>
      </div>
      <div>
        <Lbl htmlFor="ml-track">Tracking number</Lbl>
        <input id="ml-track" className={input} value={m.tracking} onChange={(e) => set("tracking", e.target.value)} placeholder="From your certified mail receipt" />
      </div>
      <div>
        <Lbl htmlFor="ml-del">Date delivered</Lbl>
        <input id="ml-del" type="date" className={input} value={m.deliveredDate} onChange={(e) => set("deliveredDate", e.target.value)} />
      </div>
      <div>
        <Lbl htmlFor="ml-reply">Date they replied (optional)</Lbl>
        <input id="ml-reply" type="date" className={input} value={m.replyDate} onChange={(e) => set("replyDate", e.target.value)} />
      </div>
      <div>
        <Lbl htmlFor="ml-notes">Notes</Lbl>
        <textarea id="ml-notes" rows={2} className={input} value={m.notes} onChange={(e) => set("notes", e.target.value)} placeholder="e.g. Green card signed by J. Doe" />
      </div>
    </FormShell>
  );
}

/** Print-only full record. */
function PrintRecord({ data, name, callFlags }: { data: TrackerData; name: (id: string) => string; callFlags: Map<string, { text: string }[]> }) {
  const th = "border border-black px-2 py-1 text-left";
  const td = "border border-black px-2 py-1 align-top";
  return (
    <div data-tracker-print="" className="hidden bg-white p-0 text-[11pt] text-black print:block">
      <style>{`@media print { body > *:not([data-tracker-print]) { display: none !important; } @page { margin: 15mm; } }`}</style>
      <h2 className="text-xl font-bold">Debt collection record</h2>
      <p>Printed {prettyDate(todayISO())}</p>
      <h3 className="mt-4 font-bold">Collectors</h3>
      <table className="mt-1 w-full border-collapse">
        <thead><tr><th className={th}>Company</th><th className={th}>Type</th><th className={th}>Phone</th><th className={th}>Account</th><th className={th}>Amount</th><th className={th}>Address</th></tr></thead>
        <tbody>
          {data.collectors.map((c) => (
            <tr key={c.id}><td className={td}>{c.name}</td><td className={td}>{KIND_LABELS[c.kind]}</td><td className={td}>{c.phone}</td><td className={td}>{c.accountRef}</td><td className={td}>{c.amount}</td><td className={`${td} whitespace-pre-line`}>{c.address}</td></tr>
          ))}
        </tbody>
      </table>
      <h3 className="mt-4 font-bold">Calls</h3>
      <table className="mt-1 w-full border-collapse">
        <thead><tr><th className={th}>Date</th><th className={th}>Time</th><th className={th}>Caller</th><th className={th}>Possible issues</th><th className={th}>Notes</th></tr></thead>
        <tbody>
          {[...data.calls].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((c) => (
            <tr key={c.id}><td className={td}>{prettyDate(c.date)}</td><td className={td}>{prettyTime(c.time)}</td><td className={td}>{name(c.collectorId)}</td><td className={td}>{(callFlags.get(c.id) ?? []).map((f) => f.text).join("; ")}</td><td className={`${td} whitespace-pre-line`}>{c.notes}</td></tr>
          ))}
        </tbody>
      </table>
      <h3 className="mt-4 font-bold">Letters</h3>
      <table className="mt-1 w-full border-collapse">
        <thead><tr><th className={th}>Sent</th><th className={th}>To</th><th className={th}>Letter</th><th className={th}>Method</th><th className={th}>Tracking</th><th className={th}>Delivered</th></tr></thead>
        <tbody>
          {[...data.mail].sort((a, b) => a.sentDate.localeCompare(b.sentDate)).map((m) => (
            <tr key={m.id}><td className={td}>{prettyDate(m.sentDate)}</td><td className={td}>{name(m.collectorId)}</td><td className={td}>{MAIL_TYPES.find((t) => t.value === m.type)?.label}</td><td className={td}>{METHOD_LABELS[m.method]}</td><td className={td}>{m.tracking}</td><td className={td}>{prettyDate(m.deliveredDate)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
