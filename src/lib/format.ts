import type { Language } from '@/types';

/** Events happen in Lahore: show everyone the same local hour regardless of where they open the link. */
const TZ = 'Asia/Karachi';
const loc = (l: Language) => (l === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB');

export const formatDate = (iso: string, l: Language, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Intl.DateTimeFormat(loc(l), { timeZone: TZ, ...opts }).format(new Date(iso));

export function timeAgo(iso: string, l: Language) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(loc(l), { numeric: 'auto' });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, s] of units) if (Math.abs(diff) >= s) return rtf.format(Math.round(diff / s), u);
  return rtf.format(0, 'minute');
}

export const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
