// src/components/tools/MultiLetterBuilder.tsx
//
// Multi-Creditor Letter Builder: fill in your details once, add every
// collector or creditor, and get a separate, personalized letter for each.
// Recipients can be imported from the Collector Tracker, and the batch can
// be logged back to it as sent. Runs entirely in the browser.

"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, ClipboardCopy, Download, Plus, Printer, Trash2, Upload } from "lucide-react";
import {
  SENDER_FIELDS,
  getLetter,
  initialValues,
  isShown,
  missingRequired,
  type LetterValues,
} from "@/lib/letters/letters";
import { Field, renderWithBlanks } from "@/components/tools/LetterGenerator";
import { loadData, newId, saveData, todayISO } from "@/lib/tracker/collectorTracker";
import { trackToolEvent } from "@/lib/calculators/track";

const BATCH_LETTERS = [
  { slug: "debt-validation", hint: "Ask each collector to prove the debt" },
  { slug: "stop-contact", hint: "Tell each collector to stop calling" },
  { slug: "judgment-proof", hint: "Tell each one your income is protected" },
  { slug: "collection-dispute", hint: "Dispute debts that are wrong" },
  { slug: "stop-robocalls", hint: "Stop automated calls from banks and lenders" },
  { slug: "hardship", hint: "Ask each creditor for a hardship plan" },
] as const;

interface Recipient {
  key: string;
  collectorId?: string;
  name: string;
  address: string;
  accountRef: string;
  amount: string;
}

const blankRecipient = (): Recipient => ({ key: newId(), name: "", address: "", accountRef: "", amount: "" });

const PER_RECIPIENT = new Set(["amountClaimed"]);

const input =
  "w-full min-h-12 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const btnPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50";
const btnGhost =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-border px-5 text-base font-semibold text-foreground hover:border-primary disabled:opacity-50";

const PRINT_STYLES = `
[data-batch-print] { display: none; }
@media print {
  @page { margin: 22mm 20mm; }
  body > *:not([data-batch-print]) { display: none !important; }
  [data-batch-print] { display: block !important; color: #000; background: #fff; font-family: Georgia, "Times New Roman", serif; font-size: 12pt; line-height: 1.5; }
  [data-batch-print] .bl { white-space: pre-wrap; word-wrap: break-word; }
  [data-batch-print] .bl + .bl { break-before: page; }
}
`;

export function MultiLetterBuilder() {
  const [slug, setSlug] = useState<string>("debt-validation");
  const def = getLetter(slug)!;
  const [values, setValues] = useState<LetterValues>(() => initialValues(getLetter("debt-validation")!));
  const [recipients, setRecipients] = useState<Recipient[]>([blankRecipient()]);
  const [open, setOpen] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState<string>("");
  const [logged, setLogged] = useState("");
  const [trackerCount, setTrackerCount] = useState(0);

  useEffect(() => {
    setMounted(true);
    setTrackerCount(loadData().collectors.length);
    trackToolEvent("calculator_viewed", { tool: "multi_letter_builder" });
  }, []);

  function pickLetter(s: string) {
    const d = getLetter(s)!;
    const keep: LetterValues = {};
    for (const f of SENDER_FIELDS) if (values[f.key] !== undefined) keep[f.key] = values[f.key];
    setSlug(s);
    setValues({ ...initialValues(d), ...keep });
    setLogged("");
    trackToolEvent("tool_option_changed", { tool: "multi_letter_builder", letter: s });
  }

  const set = (k: string, v: string | string[]) => setValues((p) => ({ ...p, [k]: v }));
  const toggleCheck = (k: string, o: string) =>
    setValues((p) => {
      const cur = Array.isArray(p[k]) ? (p[k] as string[]) : [];
      return { ...p, [k]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] };
    });

  const hasAmount = def.fields.some((f) => f.key === "amountClaimed");
  const sharedFields = def.fields.filter((f) => !PER_RECIPIENT.has(f.key));

  const letters = useMemo(
    () =>
      recipients.map((r) => ({
        r,
        text: def.build({
          ...values,
          recipientName: r.name,
          recipientAddress: r.address,
          accountRef: r.accountRef,
          amountClaimed: r.amount,
        }),
      })),
    [def, values, recipients],
  );

  // Missing items: shared (sender + letter fields) and per recipient.
  const sharedMissing = missingRequired(def, { ...values, recipientName: "x", recipientAddress: "x", accountRef: "x" }).map((f) => f.label);
  const recMissing = recipients.filter((r) => !r.name.trim() || !r.address.trim() || !r.accountRef.trim()).length;
  const ready = sharedMissing.length === 0 && recMissing === 0 && recipients.length > 0;

  function updateRecipient(key: string, patch: Partial<Recipient>) {
    setRecipients((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function importFromTracker() {
    const d = loadData();
    const wantCreditors = slug === "stop-robocalls" || slug === "hardship";
    const pool = d.collectors.filter((c) => (wantCreditors ? c.kind === "creditor" : c.kind !== "creditor"));
    const use = pool.length ? pool : d.collectors;
    const have = new Set(recipients.map((r) => r.collectorId).filter(Boolean));
    const added: Recipient[] = use
      .filter((c) => !have.has(c.id))
      .map((c) => ({ key: newId(), collectorId: c.id, name: c.name, address: c.address, accountRef: c.accountRef, amount: c.amount }));
    setRecipients((rs) => [...rs.filter((r) => r.name || r.address || r.accountRef), ...added]);
  }

  function logToTracker() {
    const d = loadData();
    const today = todayISO();
    const collectors = [...d.collectors];
    const mail = [...d.mail];
    for (const r of recipients) {
      let id = r.collectorId;
      if (!id || !collectors.some((c) => c.id === id)) {
        id = newId();
        collectors.push({
          id, name: r.name, kind: slug === "stop-robocalls" || slug === "hardship" ? "creditor" : "collector",
          phone: "", address: r.address, accountRef: r.accountRef, amount: r.amount, originalCreditor: "", firstNoticeDate: "", notes: "",
        });
        updateRecipient(r.key, { collectorId: id });
      }
      mail.push({ id: newId(), collectorId: id, type: slug, sentDate: today, method: "certified", tracking: "", deliveredDate: "", replyDate: "", notes: "" });
    }
    const ok = saveData({ ...d, collectors, mail });
    setLogged(ok ? `Logged ${recipients.length} ${recipients.length === 1 ? "letter" : "letters"} as mailed today. Add tracking numbers in the Collector Tracker.` : "Your browser didn't let us save to the tracker.");
    setTrackerCount(collectors.length);
  }

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }

  function downloadAll() {
    const sep = "\n\n" + "-".repeat(60) + "\n\n";
    const blob = new Blob([letters.map((l) => l.text).join(sep)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}-letters-${todayISO()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    trackToolEvent("report_download_clicked", { tool: "multi_letter_builder", letter: slug, count: recipients.length });
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Step 1 */}
      <section className="print:hidden" aria-labelledby="mlb-1">
        <h2 id="mlb-1" className="text-2xl sm:text-3xl">1. Choose a letter</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Letter type">
          {BATCH_LETTERS.map((b) => {
            const d = getLetter(b.slug)!;
            const on = b.slug === slug;
            return (
              <button
                key={b.slug}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pickLetter(b.slug)}
                className={`rounded-2xl border-2 p-4 text-left transition ${on ? "border-primary bg-primary-soft/50" : "border-border bg-card hover:border-primary"}`}
              >
                <span className="flex items-center gap-2 text-lg font-semibold text-foreground">
                  {on && <Check className="h-5 w-5 text-primary" aria-hidden="true" />}
                  {d.name}
                </span>
                <span className="mt-1 block text-base text-muted-foreground">{b.hint}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-base text-muted-foreground">
          {def.intro.split(". ")[0]}.{" "}
          <Link href={`/financial-tools/letter-generator/${def.slug}`} className="font-semibold text-primary underline">
            Learn about this letter
          </Link>
        </p>
      </section>

      {/* Step 2 */}
      <section className="mt-10 rounded-3xl border-2 border-border bg-card p-5 sm:p-7 print:hidden" aria-labelledby="mlb-2">
        <h2 id="mlb-2" className="text-2xl sm:text-3xl">2. Your details (once)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {SENDER_FIELDS.map((f) => (
            <Field key={f.key} f={f} values={values} set={set} toggleCheck={toggleCheck} />
          ))}
        </div>
        {sharedFields.filter((f) => isShown(f, values)).length > 0 && (
          <div className="mt-6 grid gap-4 border-t border-border pt-5">
            <p className="font-display text-lg text-foreground">Used in every letter</p>
            {sharedFields
              .filter((f) => isShown(f, values))
              .map((f) => (
                <Field key={f.key} f={f} values={values} set={set} toggleCheck={toggleCheck} />
              ))}
          </div>
        )}
      </section>

      {/* Step 3 */}
      <section className="mt-10 print:hidden" aria-labelledby="mlb-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="mlb-3" className="text-2xl sm:text-3xl">3. Who are you writing to?</h2>
          {trackerCount > 0 && (
            <button type="button" className={btnGhost} onClick={importFromTracker}>
              <Upload className="h-5 w-5" aria-hidden="true" /> Add from my Collector Tracker
            </button>
          )}
        </div>
        <ol className="mt-4 grid gap-4">
          {recipients.map((r, i) => (
            <li key={r.key} className="rounded-3xl border-2 border-border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-xl text-foreground">Letter {i + 1}</p>
                {recipients.length > 1 && (
                  <button
                    type="button"
                    className={btnGhost}
                    aria-label={`Remove letter ${i + 1}`}
                    onClick={() => setRecipients((rs) => rs.filter((x) => x.key !== r.key))}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
                  </button>
                )}
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`r-name-${r.key}`} className="mb-1.5 block text-base font-medium">{def.recipientLabel} name *</label>
                  <input id={`r-name-${r.key}`} className={input} value={r.name} onChange={(e) => updateRecipient(r.key, { name: e.target.value })} />
                </div>
                <div>
                  <label htmlFor={`r-acct-${r.key}`} className="mb-1.5 block text-base font-medium">Account or reference number *</label>
                  <input id={`r-acct-${r.key}`} className={input} value={r.accountRef} onChange={(e) => updateRecipient(r.key, { accountRef: e.target.value })} />
                </div>
                <div>
                  <label htmlFor={`r-addr-${r.key}`} className="mb-1.5 block text-base font-medium">Mailing address *</label>
                  <textarea id={`r-addr-${r.key}`} rows={3} className={input} value={r.address} placeholder={"Street\nCity, State ZIP"} onChange={(e) => updateRecipient(r.key, { address: e.target.value })} />
                </div>
                {hasAmount && (
                  <div>
                    <label htmlFor={`r-amt-${r.key}`} className="mb-1.5 block text-base font-medium">Amount they say you owe (optional)</label>
                    <input id={`r-amt-${r.key}`} className={input} inputMode="decimal" value={r.amount} onChange={(e) => updateRecipient(r.key, { amount: e.target.value })} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className={`${btnGhost} mt-4`} onClick={() => setRecipients((rs) => [...rs, blankRecipient()])}>
          <Plus className="h-5 w-5" aria-hidden="true" /> Add another
        </button>
      </section>

      {/* Step 4 */}
      <section className="mt-10 print:hidden" aria-labelledby="mlb-4">
        <h2 id="mlb-4" className="text-2xl sm:text-3xl">4. Review and print</h2>
        {!ready && (
          <p className="mt-3 rounded-xl border border-gold/50 bg-gold/10 p-3 text-base">
            Still needed:{" "}
            {[...sharedMissing, recMissing ? `name, address and account number for ${recMissing} ${recMissing === 1 ? "letter" : "letters"}` : ""]
              .filter(Boolean)
              .join(", ")}
            . Missing parts show as <mark className="rounded bg-amber-100 px-1 text-amber-900">[highlighted]</mark> below.
          </p>
        )}
        <div className="mt-4 grid gap-3">
          {letters.map(({ r, text }, i) => (
            <details key={r.key} open={open === i} className="rounded-2xl border-2 border-border bg-card" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && setOpen(i)}>
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-5 py-3 text-lg font-semibold">
                <span>Letter {i + 1}: {r.name || "(no name yet)"}</span>
              </summary>
              <div className="border-t border-border px-5 pb-5">
                <div className="mt-4 whitespace-pre-wrap rounded-xl bg-background p-4 font-serif text-[15px] leading-relaxed text-foreground">
                  {renderWithBlanks(text)}
                </div>
                <button type="button" className={`${btnGhost} mt-3`} onClick={() => copy(text, r.key)}>
                  <ClipboardCopy className="h-4 w-4" aria-hidden="true" /> {copied === r.key ? "Copied" : "Copy this letter"}
                </button>
              </div>
            </details>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className={btnPrimary}
            disabled={!ready}
            onClick={() => {
              trackToolEvent("report_print_clicked", { tool: "multi_letter_builder", letter: slug, count: recipients.length });
              window.setTimeout(() => window.print(), 30);
            }}
          >
            <Printer className="h-5 w-5" aria-hidden="true" /> Print all {recipients.length} {recipients.length === 1 ? "letter" : "letters"}
          </button>
          <button type="button" className={btnGhost} disabled={!ready} onClick={downloadAll}>
            <Download className="h-5 w-5" aria-hidden="true" /> Download as text
          </button>
          <button type="button" className={btnGhost} disabled={!ready} onClick={logToTracker}>
            <Check className="h-5 w-5" aria-hidden="true" /> Log as mailed in my tracker
          </button>
        </div>
        {logged && (
          <p className="mt-3 text-base font-semibold text-success" aria-live="polite">
            {logged}{" "}
            <Link href="/financial-tools/collector-tracker" className="text-primary underline">Open the tracker</Link>
          </p>
        )}
        <p className="mt-4 text-base text-muted-foreground">
          Each letter prints on its own page. To save as a PDF, choose &ldquo;Save as PDF&rdquo; in the print dialog. Sign each
          letter, keep a copy, and consider certified mail with return receipt so you have proof of delivery.
        </p>
      </section>

      {mounted &&
        createPortal(
          <div data-batch-print="">
            <style>{PRINT_STYLES}</style>
            {letters.map(({ r, text }) => (
              <div key={r.key} className="bl">{text}</div>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
