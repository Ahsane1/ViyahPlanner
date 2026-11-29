import type { Guest, WeddingEvent } from '@/types';

/** Short stable hash so tokens cannot be guessed by counting up ids. Demo-grade only; a real backend would issue random tokens. */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36).slice(0, 5);
};

/** One token per household record (one Guest row), because that row owns the adults/children counts. */
export const tokenFor = (g: Guest) => `${g.id.replace(/^g-/, '')}-${hash(g.id + 'viyah')}`;
export const findByToken = (token: string | undefined, guests: Guest[]) => guests.find((g) => tokenFor(g) === token);
export const linkFor = (g: Guest) => `${window.location.origin}/rsvp/${tokenFor(g)}`;

/** Pull a token out of either a raw token or a full invitation URL (what a QR scan or manual entry gives). */
export const tokenFromScan = (raw: string) => raw.trim().split(/[/?#]/).filter(Boolean).pop() ?? '';

export const waShare = (phone: string | undefined, text: string) => {
  const d = (phone ?? '').replace(/\D/g, '');
  const num = d.length >= 10 ? (d.startsWith('0') ? '92' + d.slice(1) : d) : '';
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
};

export function buildIcs(events: Pick<WeddingEvent, 'id' | 'title' | 'date' | 'venue'>[]) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const body = events.map((e) => {
    const start = new Date(e.date);
    return ['BEGIN:VEVENT', `UID:${e.id}@viyahplanner`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 4 * 3600000))}`, `SUMMARY:${e.title}`, `LOCATION:${e.venue.replace(/,/g, '\\,')}`, 'END:VEVENT'].join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ViyahPlanner//EN', ...body, 'END:VCALENDAR'].join('\r\n');
}

export function downloadIcs(events: Pick<WeddingEvent, 'id' | 'title' | 'date' | 'venue'>[]) {
  const url = URL.createObjectURL(new Blob([buildIcs(events)], { type: 'text/calendar' }));
  Object.assign(document.createElement('a'), { href: url, download: 'wedding.ics' }).click();
  URL.revokeObjectURL(url);
}
