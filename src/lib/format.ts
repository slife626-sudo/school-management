import type { Lang } from "./i18n";

export function locale(lang: Lang) {
  return lang === "bn" ? "bn-BD" : "en-US";
}

export function fmtNum(n: number, lang: Lang, digits = 0) {
  return new Intl.NumberFormat(locale(lang), {
    minimumFractionDigits: digits,
    maximumFractionDigits: Math.max(digits, 2),
  }).format(n);
}

export function money(n: number, lang: Lang) {
  return "৳ " + new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 2 }).format(n);
}

export function fmtDate(d: string | null | undefined, lang: Lang) {
  if (!d) return "—";
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  if (!y) return d;
  return new Intl.DateTimeFormat(locale(lang), { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(Date.UTC(y, m - 1, day)),
  );
}

/** "2026-03" → "মার্চ ২০২৬" / "March 2026" */
export function fmtMonth(ym: string, lang: Lang) {
  if (!ym) return "—";
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  return new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
}

/** বাংলাদেশ সময় অনুযায়ী আজকের তারিখ YYYY-MM-DD */
export function todayBD() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
}

export function currentMonthBD() {
  return todayBD().slice(0, 7);
}

export function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

export function intOrNull(v: FormDataEntryValue | null): number | null {
  const s = str(v);
  if (!s) return null;
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : null;
}

export function numOr0(v: FormDataEntryValue | null): number {
  const n = parseFloat(str(v));
  return Number.isFinite(n) ? n : 0;
}

export function dateOrNull(v: FormDataEntryValue | null): string | null {
  const s = str(v);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

export function fmtYear(n: number | string, lang: Lang) {
  return new Intl.NumberFormat(locale(lang), { useGrouping: false }).format(Number(n));
}
