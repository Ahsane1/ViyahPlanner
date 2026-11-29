import type { Language } from '@/types';

/** Date-only helpers for the calendar. Dates travel as 'yyyy-mm-dd' strings, so no timezone can shift them. */
const TZ = 'Asia/Karachi';
export const localeOf = (l: Language) => (l === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB');

const pad = (n: number) => String(n).padStart(2, '0');
export const toIso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
export const isIso = (s: string | undefined): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const parts = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };

/** Today in Lahore, so "today" matches what the organizers see wherever the page is opened. */
export const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());

/** The Lahore calendar day of an ISO timestamp (events are stored as instants). */
export const dayOf = (instant: string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(instant));

export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function addDays(iso: string, n: number) {
  const { y, m, d } = parts(iso);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return toIso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

export function addMonths(iso: string, n: number) {
  const { y, m, d } = parts(iso);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const yy = t.getUTCFullYear(); const mm = t.getUTCMonth() + 1;
  return toIso(yy, mm, Math.min(d, daysInMonth(yy, mm)));
}

/** Six weeks of ISO dates covering the month, Sunday first. Days outside the month are marked. */
export function monthGrid(iso: string) {
  const { y, m } = parts(iso);
  const dow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  return Array.from({ length: 42 }, (_, i) => {
    const t = new Date(Date.UTC(y, m - 1, 1 - dow + i));
    const out = toIso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    return { iso: out, day: t.getUTCDate(), inMonth: t.getUTCMonth() === m - 1 };
  });
}

export const monthLabel = (iso: string, l: Language) => {
  const { y, m } = parts(iso);
  return new Intl.DateTimeFormat(localeOf(l), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
};

/** Short weekday names, Sunday first. 1 Jan 2023 was a Sunday. */
export const weekdayLabels = (l: Language) =>
  Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(localeOf(l), { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + i))));

export const longDate = (iso: string, l: Language) => {
  const { y, m, d } = parts(iso);
  return new Intl.DateTimeFormat(localeOf(l), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
};

export const shortDate = (iso: string, l: Language) => {
  const { y, m, d } = parts(iso);
  return new Intl.DateTimeFormat(localeOf(l), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
};

/** '19:00' to '7:00 pm' in the active language. */
export const clockTime = (hhmm: string, l: Language) =>
  new Intl.DateTimeFormat(localeOf(l), { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' }).format(new Date(`1970-01-01T${hhmm}:00Z`));