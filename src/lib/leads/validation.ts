// src/lib/leads/validation.ts
//
// One set of contact-field rules for every lead form on the site
// (LeadForm, CityConsultationForm, InlineConsultationCard,
// FinancialConsultationModal, ContactForm). Before this file each form
// carried its own copy, and the tool card / popup accepted any string with
// 10+ digits (11-digit numbers, 000-000-0000, non-U.S. numbers) while the
// main form rejected them. The same functions are meant to be reused on
// the server by the lead endpoint, so they must stay dependency-free.

export function stripPhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

/** U.S. 10-digit number (a leading country code "1" is accepted and
 *  dropped). Returns an error message, or null when valid. */
export function validatePhone(raw: string): string | null {
  let digits = stripPhone(raw ?? "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10) return "Please enter a valid 10-digit phone number.";
  if (/^(\d)\1{9}$/.test(digits)) return "Please enter a valid phone number.";
  if (digits === "1234567890" || digits === "0123456789") return "Please enter a valid phone number.";
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return "Please enter a valid U.S. phone number.";
  return null;
}

/** Normalised 10-digit form of a phone that passed validatePhone. */
export function normalizePhone(raw: string): string {
  let digits = stripPhone(raw ?? "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  return digits;
}

export function validateEmail(raw: string): string | null {
  const v = (raw ?? "").trim();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!v || !re.test(v)) return "Please enter a valid email address.";
  return null;
}

export function validateName(raw: string, label: "first name" | "last name" | "full name"): string | null {
  const v = (raw ?? "").trim();
  if (!v) return `Please enter your ${label}.`;
  if (v.length > 80) return `Please shorten your ${label}.`;
  if (!/[\p{L}]/u.test(v)) return `Please enter a valid ${label}.`;
  return null;
}
