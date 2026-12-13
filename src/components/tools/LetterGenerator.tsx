// src/components/tools/LetterGenerator.tsx
//
// Letter Generator (Dec 2026). One client component renders any letter
// defined in src/lib/letters/letters.ts:
//   • form on the left, live letter preview on the right (stacked on mobile)
//   • required fields marked *, with a "Still needed" list instead of
//     letting a letter with [bracketed placeholders] be printed or copied
//   • optional "Edit the letter text" mode for final wording changes
//   • Print / Save as PDF via the native print dialog — a print-only portal
//     shows just the letter, with no WeHelpFinance branding (it is the
//     visitor's own letter)
//   • Copy text and Download .txt
//   • after a print, the shared FinancialConsultationModal is offered once,
//     like every other tool
// Privacy: nothing typed here is stored or transmitted. Analytics events
// carry only the tool and letter slugs, never letter content.

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, PencilLine, Printer, RotateCcw } from "lucide-react";
import {
  allFields,
  initialValues,
  isShown,
  missingRequired,
  getLetter,
  type LetterField,
  type LetterValues,
} from "@/lib/letters/letters";
import { trackToolEvent } from "@/lib/calculators/track";
import { FinancialConsultationModal } from "@/components/shared/FinancialConsultationModal";
import { wasConsultationSubmitted } from "@/lib/leads/consultationLead";

const PRINT_STYLES = `
[data-letter-print] { display: none; }
@media print {
  @page { margin: 22mm 20mm; }
  body > *:not([data-letter-print]) { display: none !important; }
  [data-letter-print] {
    display: block !important;
    color: #000;
    background: #fff;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 12pt;
    line-height: 1.5;
    white-space: pre-wrap;
    word-wrap: break-word;
  }
}
`;

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

export function LetterGenerator({ slug }: { slug: string }) {
  const def = getLetter(slug)!;
  const fields = useMemo(() => allFields(def), [def]);
  const [values, setValues] = useState<LetterValues>(() => initialValues(def));
  const [editing, setEditing] = useState(false);
  const [editedText, setEditedText] = useState("");
  const [copied, setCopied] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const printedRef = useRef(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const completedRef = useRef(false);

  const generated = useMemo(() => def.build(values), [def, values]);
  const missing = useMemo(() => missingRequired(def, values), [def, values]);
  const letterText = editing ? editedText : generated;
  const ready = missing.length === 0 && !/\[[^\]\n]+\]/.test(letterText);

  useEffect(() => {
    setMounted(true);
    trackToolEvent("calculator_viewed", { tool: "letter_generator", letter: def.slug });
  }, [def.slug]);

  useEffect(() => {
    if (ready && !completedRef.current) {
      completedRef.current = true;
      trackToolEvent("calculation_completed", { tool: "letter_generator", letter: def.slug });
    }
  }, [ready, def.slug]);

  useEffect(() => {
    function afterAction() {
      if (!printedRef.current) return;
      printedRef.current = false;
      if (wasConsultationSubmitted()) return;
      trackToolEvent("report_action_modal_viewed", {
        tool: "letter_generator",
        source: "financial_consultation_modal",
      });
      setModalOpen(true);
    }
    window.addEventListener("afterprint", afterAction);
    return () => window.removeEventListener("afterprint", afterAction);
  }, []);

  function set(key: string, value: string | string[]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function toggleCheck(key: string, option: string) {
    setValues((v) => {
      const cur = Array.isArray(v[key]) ? (v[key] as string[]) : [];
      return { ...v, [key]: cur.includes(option) ? cur.filter((o) => o !== option) : [...cur, option] };
    });
  }

  function startEditing() {
    setEditedText(generated);
    setEditing(true);
    trackToolEvent("tool_option_changed", { tool: "letter_generator", letter: def.slug, option: "edit_text" });
  }

  function guard(): boolean {
    if (ready) return true;
    setShowMissing(true);
    document.getElementById("letter-missing")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }

  function onPrint(e: React.MouseEvent<HTMLButtonElement>) {
    if (!guard()) return;
    triggerRef.current = e.currentTarget;
    printedRef.current = true;
    trackToolEvent("report_print_clicked", { tool: "letter_generator", letter: def.slug });
    window.setTimeout(() => window.print(), 30);
  }

  async function onCopy() {
    if (!guard()) return;
    try {
      await navigator.clipboard.writeText(letterText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      trackToolEvent("tool_option_changed", { tool: "letter_generator", letter: def.slug, option: "copy" });
    } catch {
      /* clipboard blocked — the text is still visible to select manually */
    }
  }

  function onDownload() {
    if (!guard()) return;
    const blob = new Blob([letterText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${def.slug}-letter.txt`;
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("report_download_clicked", { tool: "letter_generator", letter: def.slug });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
      {/* ── Form ── */}
      <form
        id="letter-form"
        className="scroll-mt-24 rounded-3xl border border-border bg-card p-5 sm:p-7 print:hidden"
        onSubmit={(e) => e.preventDefault()}
        aria-label={`${def.name} details`}
      >
        <p className="text-sm text-muted-foreground">
          Fields marked <span className="font-semibold text-destructive">*</span> are required. The
          letter updates as you type. Nothing you enter is saved or sent anywhere.
        </p>
        <FieldGroup title="Your details" fields={fields.slice(0, 4)} values={values} set={set} toggleCheck={toggleCheck} />
        <FieldGroup title={`${def.recipientLabel} details`} fields={fields.slice(4, 7)} values={values} set={set} toggleCheck={toggleCheck} />
        <FieldGroup title="About the letter" fields={fields.slice(7)} values={values} set={set} toggleCheck={toggleCheck} />
      </form>

      {/* ── Preview + actions ── */}
      <div className="space-y-4 lg:sticky lg:top-24 print:hidden">
        <div
          id="letter-missing"
          aria-live="polite"
          className={`rounded-2xl border px-4 py-3 text-sm ${
            ready
              ? "border-success/40 bg-success/10 text-foreground"
              : showMissing
                ? "border-destructive/40 bg-destructive/10 text-foreground"
                : "border-border bg-muted/40 text-muted-foreground"
          }`}
        >
          {ready ? (
            <span className="inline-flex items-center gap-2 font-medium">
              <Check className="h-4 w-4 text-success" aria-hidden="true" /> Your letter is ready to
              review, print, or save.
            </span>
          ) : missing.length > 0 ? (
            <>
              <span className="font-medium text-foreground">Still needed: </span>
              {missing.map((f) => f.label.replace(/ \(optional\)$/, "").replace(/\?$/, "")).join(", ")}.
            </>
          ) : (
            <>Replace the [bracketed] text in your edited letter before printing.</>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Letter preview
            </p>
            {editing ? (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Back to form version
              </button>
            ) : (
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                <PencilLine className="h-4 w-4" aria-hidden="true" /> Edit the letter text
              </button>
            )}
          </div>
          {editing ? (
            <>
              <label htmlFor="letter-edit" className="sr-only">
                Edit your letter
              </label>
              <textarea
                id="letter-edit"
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                rows={28}
                className="w-full rounded-xl border border-border bg-background p-3 font-serif text-[15px] leading-relaxed text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                You&apos;re editing the final text. Changes in the form won&apos;t apply until you go
                back to the form version.
              </p>
            </>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto whitespace-pre-wrap font-serif text-[15px] leading-relaxed text-gray-900">
              {renderWithBlanks(letterText)}
            </div>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={onPrint}
            aria-disabled={!ready}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-primary/30 ${
              ready ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-muted-foreground"
            }`}
          >
            <Printer className="h-4 w-4" aria-hidden="true" /> Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onCopy}
            aria-disabled={!ready}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {copied ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy text"}
          </button>
          <button
            type="button"
            onClick={onDownload}
            aria-disabled={!ready}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Download .txt
          </button>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          To save as a PDF, choose &ldquo;Save as PDF&rdquo; as the printer in the print dialog. Sign
          the printed letter and keep a copy for your records.
        </p>
      </div>

      {mounted &&
        createPortal(
          <>
            <style>{PRINT_STYLES}</style>
            <div data-letter-print="">{letterText}</div>
          </>,
          document.body,
        )}

      <FinancialConsultationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        returnFocus={triggerRef}
        intro="Your letter is ready"
        meta={{
          toolName: "letter_generator",
          reportGenerated: true,
          reportPrinted: true,
          reportDownloaded: false,
        }}
      />
    </div>
  );
}

/** Highlights [bracketed] placeholders so it's obvious what is still missing. */
export function renderWithBlanks(text: string) {
  const parts = text.split(/(\[[^\]\n]+\])/g);
  return parts.map((p, i) =>
    /^\[[^\]\n]+\]$/.test(p) ? (
      <mark key={i} className="rounded bg-amber-100 px-1 text-amber-900">
        {p}
      </mark>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

function FieldGroup({
  title,
  fields,
  values,
  set,
  toggleCheck,
}: {
  title: string;
  fields: LetterField[];
  values: LetterValues;
  set: (k: string, v: string | string[]) => void;
  toggleCheck: (k: string, o: string) => void;
}) {
  const visible = fields.filter((f) => isShown(f, values));
  if (visible.length === 0) return null;
  return (
    <fieldset className="mt-6 space-y-4 border-t border-border pt-5 first-of-type:border-t-0">
      <legend className="font-display text-lg text-foreground">{title}</legend>
      {visible.map((f) => (
        <Field key={f.key} f={f} values={values} set={set} toggleCheck={toggleCheck} />
      ))}
    </fieldset>
  );
}

export function Field({
  f,
  values,
  set,
  toggleCheck,
}: {
  f: LetterField;
  values: LetterValues;
  set: (k: string, v: string | string[]) => void;
  toggleCheck: (k: string, o: string) => void;
}) {
  const id = `lf-${f.key}`;
  const helpId = f.help ? `${id}-help` : undefined;
  const label = (
    <>
      {f.label}
      {f.required && (
        <>
          <span className="ml-0.5 text-destructive" aria-hidden="true">
            *
          </span>
          <span className="sr-only"> (required)</span>
        </>
      )}
    </>
  );
  const val = typeof values[f.key] === "string" ? (values[f.key] as string) : "";

  if (f.type === "checks") {
    const cur = Array.isArray(values[f.key]) ? (values[f.key] as string[]) : [];
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">{label}</legend>
        <div className="space-y-2">
          {f.options!.map((o) => (
            <label key={o.value} className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-border px-3 py-2.5 text-sm text-foreground hover:bg-muted/50">
              <input
                type="checkbox"
                checked={cur.includes(o.value)}
                onChange={() => toggleCheck(f.key, o.value)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
              />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      {f.type === "textarea" ? (
        <textarea
          id={id}
          rows={3}
          value={val}
          placeholder={f.placeholder}
          aria-describedby={helpId}
          aria-required={f.required || undefined}
          onChange={(e) => set(f.key, e.target.value)}
          className={inputClass}
        />
      ) : f.type === "select" ? (
        <select
          id={id}
          value={val}
          aria-describedby={helpId}
          aria-required={f.required || undefined}
          onChange={(e) => set(f.key, e.target.value)}
          className={inputClass}
        >
          {!f.defaultValue && <option value="">Choose one</option>}
          {f.options!.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === "money" ? (
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true">
            $
          </span>
          <input
            id={id}
            type="text"
            inputMode="decimal"
            value={val}
            placeholder={f.placeholder}
            aria-describedby={helpId}
            aria-required={f.required || undefined}
            onChange={(e) => set(f.key, e.target.value)}
            className={`${inputClass} pl-8`}
          />
        </div>
      ) : (
        <input
          id={id}
          type={f.type === "date" ? "date" : "text"}
          value={val}
          placeholder={f.placeholder}
          aria-describedby={helpId}
          aria-required={f.required || undefined}
          autoComplete={f.key === "fullName" ? "name" : f.key === "street" ? "street-address" : f.key === "email" ? "email" : "off"}
          onChange={(e) => set(f.key, e.target.value)}
          className={inputClass}
        />
      )}
      {f.help && (
        <p id={helpId} className="mt-1.5 text-xs text-muted-foreground">
          {f.help}
        </p>
      )}
    </div>
  );
}
