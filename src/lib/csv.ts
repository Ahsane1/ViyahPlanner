import Papa from 'papaparse';
import type { Guest, SeatTable, Side, Tag, WeddingEvent } from '@/types';
import { eventStats } from './stats';

export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

export function exportGuests(guests: Guest[], events: WeddingEvent[]) {
  const rows = guests.map((g) => {
    const row: Record<string, string | number> = { name: g.name, household: g.household ?? '', phone: g.phone ?? '', side: g.side, tags: g.tags.join(';') };
    for (const e of events) {
      const i = g.invites.find((x) => x.eventId === e.id);
      row[`${e.title} status`] = i?.status ?? '';
      row[`${e.title} adults`] = i?.adults ?? '';
      row[`${e.title} children`] = i?.children ?? '';
    }
    return row;
  });
  download('viyahplanner-guests.csv', Papa.unparse(rows));
}

/** The one-page sheet a caterer or venue manager needs: final numbers per function. */
export function exportVendorSheet(events: WeddingEvent[], guests: Guest[]) {
  const rows = events.map((e) => {
    const s = eventStats(e, guests);
    return { function: e.title, date: e.date.slice(0, 10), venue: e.venue, capacity: e.capacity, confirmed_adults: s.adultsConfirmed, confirmed_children: s.childrenConfirmed, confirmed_total: s.confirmed, still_pending: s.pending };
  });
  download('viyahplanner-headcount.csv', Papa.unparse(rows));
}

export interface ImportRow { name: string; phone?: string; household?: string; side: Side; tags: Tag[]; eventKinds: string[]; error?: string }

const TAGS: Tag[] = ['family', 'friends', 'vip', 'elders'];

export function parseImport(text: string): ImportRow[] {
  const { data } = Papa.parse<Record<string, string>>(text.trim(), { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase() });
  return data.map((r) => {
    const name = (r.name ?? '').trim();
    const side = (r.side ?? '').trim().toLowerCase() === 'groom' ? 'groom' : 'bride';
    const tags = (r.tags ?? '').split(/[;|]/).map((t) => t.trim().toLowerCase()).filter((t): t is Tag => TAGS.includes(t as Tag));
    const eventKinds = (r.events ?? '').split(/[;|]/).map((t) => t.trim().toLowerCase()).filter(Boolean);
    return { name, phone: r.phone?.trim(), household: r.household?.trim() || name, side, tags, eventKinds, error: name.length < 2 ? 'missing name' : undefined } as ImportRow;
  });
}

export const SAMPLE_CSV = `name,phone,household,side,tags,events
Farhan Qadir,0300-5551234,Qadir household,groom,family,mehndi;baraat;walima
Sadia Jameel,0321-7788990,Sadia Jameel,bride,friends,mehndi;baraat
Imran Sheikh,0333-4021177,Sheikh household,groom,family,baraat
Tariq Mahmood,0345-1122334,Mahmood household,bride,family;elders,dholki;mehndi;baraat;walima
,0300-0000000,,bride,,
Nimra Khan,0311-9988776,Nimra Khan,bride,friends,mehndi`;

/** One row per household for a function: where they sit, or blank if they still need a table. Hand this to the venue. */
export function exportSeating(event: WeddingEvent, tables: SeatTable[], guests: Guest[], assignments: Record<string, string>) {
  const rows = guests.flatMap((g) => {
    const inv = g.invites.find((i) => i.eventId === event.id);
    if (!inv || inv.status === 'declined') return [];
    const table = tables.find((t) => t.id === assignments[`${event.id}:${g.id}`]);
    return [{ table: table?.name ?? '', guest: g.name, household: g.household ?? '', adults: inv.adults, children: inv.children, people: inv.adults + inv.children, rsvp: inv.status }];
  });
  rows.sort((a, b) => (a.table || '\uffff').localeCompare(b.table || '\uffff', undefined, { numeric: true }) || a.guest.localeCompare(b.guest));
  download(`viyahplanner-seating-${event.kind}.csv`, Papa.unparse(rows));
}
