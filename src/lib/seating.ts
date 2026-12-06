import type { Guest, HallItem, HallItemKind, Invite, SeatTable, TableShape } from '@/types';
import { heads } from './stats';

/** The hall floor is a fixed drawing area. Tables are positioned in these units (1 unit = 1 css px). */
export const FLOOR = { w: 960, minH: 640, grid: 8, top: 104 };
export const SIZE: Record<TableShape, { w: number; h: number }> = {
  round: { w: 120, h: 120 }, long: { w: 208, h: 88 },
  // Sofas, chairs and the couple's seat draw their furniture in the top 60px and keep the label underneath.
  sofa: { w: 176, h: 112 }, chairs: { w: 208, h: 104 }, couple: { w: 144, h: 112 },
};
export const ITEM_SIZE: Record<HallItemKind, { w: number; h: number }> = { 'stage-round': { w: 160, h: 160 }, 'stage-long': { w: 280, h: 104 }, 'stage-elevated': { w: 232, h: 128 } };
export const STACKED_SHAPES: TableShape[] = ['sofa', 'chairs', 'couple'];
export const DEFAULT_SEATS: Record<TableShape, number> = { round: 10, long: 10, sofa: 3, chairs: 4, couple: 2 };

export type Assignments = Record<string, string>; // `${eventId}:${guestId}` -> tableId
export const seatKey = (eventId: string, guestId: string) => `${eventId}:${guestId}`;

/** One seating unit: a household row with the headcount it brings to this function. */
export interface Party { guest: Guest; invite: Invite; heads: number }

/** Households that need a chair: invited and not declined. Pending guests are included so the plan is ready before they reply. */
export function partiesFor(eventId: string, guests: Guest[]): Party[] {
  const out: Party[] = [];
  for (const guest of guests) {
    const invite = guest.invites.find((i) => i.eventId === eventId);
    if (invite && invite.status !== 'declined') out.push({ guest, invite, heads: heads(invite) });
  }
  return out;
}

export type TableState = 'ok' | 'full' | 'over';

export interface TableLoad {
  table: SeatTable;
  parties: Party[];
  seated: number;
  free: number;
  over: number;
  state: TableState;
  /** Households still holding a seat after declining. They no longer count, but the organizer should release the seat. */
  declined: Guest[];
}

export function tableLoads(eventId: string, tables: SeatTable[], guests: Guest[], assignments: Assignments): Map<string, TableLoad> {
  const map = new Map<string, TableLoad>();
  for (const table of tables) map.set(table.id, { table, parties: [], seated: 0, free: table.capacity, over: 0, state: 'ok', declined: [] });
  for (const guest of guests) {
    const load = map.get(assignments[seatKey(eventId, guest.id)] ?? '');
    const invite = guest.invites.find((i) => i.eventId === eventId);
    if (!load || !invite) continue;
    if (invite.status === 'declined') { load.declined.push(guest); continue; }
    load.parties.push({ guest, invite, heads: heads(invite) });
    load.seated += heads(invite);
  }
  for (const l of map.values()) {
    l.free = Math.max(0, l.table.capacity - l.seated);
    l.over = Math.max(0, l.seated - l.table.capacity);
    l.state = l.over > 0 ? 'over' : l.free === 0 && l.seated > 0 ? 'full' : 'ok';
  }
  return map;
}

export interface SeatSummary {
  planned: number; // people who need a seat
  seated: number;
  unseated: Party[];
  unseatedHeads: number;
  seats: number; // total chairs across all tables
  shortBy: number; // people who cannot get a chair even if every table fills
  overTables: TableLoad[];
  declinedHolders: { guest: Guest; table: SeatTable }[];
}

export function summarize(eventId: string, tables: SeatTable[], guests: Guest[], assignments: Assignments): SeatSummary {
  const loads = tableLoads(eventId, tables, guests, assignments);
  const parties = partiesFor(eventId, guests);
  const seatedIds = new Set<string>();
  for (const l of loads.values()) for (const p of l.parties) seatedIds.add(p.guest.id);
  const unseated = parties.filter((p) => !seatedIds.has(p.guest.id));
  const planned = parties.reduce((n, p) => n + p.heads, 0);
  const unseatedHeads = unseated.reduce((n, p) => n + p.heads, 0);
  const seats = tables.reduce((n, t) => n + t.capacity, 0);
  return {
    planned, seated: planned - unseatedHeads, unseated, unseatedHeads, seats,
    shortBy: Math.max(0, planned - seats),
    overTables: [...loads.values()].filter((l) => l.state === 'over'),
    declinedHolders: [...loads.values()].flatMap((l) => l.declined.map((guest) => ({ guest, table: l.table }))),
  };
}

/* ---------- layout ---------- */

const snap = (n: number) => Math.round(n / FLOOR.grid) * FLOOR.grid;
export const clampToFloor = (x: number, y: number, shape: TableShape, floorH: number) => ({
  x: snap(Math.min(Math.max(x, 8), FLOOR.w - SIZE[shape].w - 8)),
  y: snap(Math.min(Math.max(y, FLOOR.top - 24), floorH - SIZE[shape].h - 8)),
});

export const clampItemToFloor = (x: number, y: number, kind: HallItemKind, floorH: number) => ({
  x: snap(Math.min(Math.max(x, 8), FLOOR.w - ITEM_SIZE[kind].w - 8)),
  y: snap(Math.min(Math.max(y, FLOOR.top - 24), floorH - ITEM_SIZE[kind].h - 8)),
});

export const floorHeight = (tables: SeatTable[], items: HallItem[] = []) =>
  Math.max(FLOOR.minH, ...tables.map((t) => t.y + SIZE[t.shape].h + 48), ...items.map((i) => i.y + ITEM_SIZE[i.kind].h + 48));

/** First free spot for a w-by-h piece, scanning the floor row by row. Falls back to the space below everything. */
export function findFreeSpot(taken: { x: number; y: number; w: number; h: number }[], w: number, h: number) {
  for (let y = FLOOR.top; y < FLOOR.top + 1600; y += 16) {
    for (let x = 16; x <= FLOOR.w - w - 16; x += 16) {
      if (taken.every((t) => x + w + 12 <= t.x || t.x + t.w + 12 <= x || y + h + 12 <= t.y || t.y + t.h + 12 <= y)) return { x: snap(x), y: snap(y) };
    }
  }
  return { x: 16, y: Math.max(FLOOR.top, ...taken.map((t) => t.y + t.h + 20)) };
}

/** Positions for `count` tables laid out in rows below the stage, continuing after `after` existing tables. */
export function gridPositions(count: number, shape: TableShape, after = 0) {
  const { w, h } = SIZE[shape];
  const gap = 40;
  const cols = Math.max(1, Math.floor((FLOOR.w - 32 + gap) / (w + gap)));
  const left = snap((FLOOR.w - (cols * (w + gap) - gap)) / 2);
  return Array.from({ length: count }, (_, k) => {
    const i = after + k;
    return { x: left + (i % cols) * (w + gap), y: FLOOR.top + Math.floor(i / cols) * (h + gap) };
  });
}

/** Seat dot positions around (round) or along (long) a table, relative to the table's own box. */
export function seatDots(shape: TableShape, capacity: number) {
  const n = Math.min(capacity, 24);
  const { w, h } = SIZE[shape];
  if (shape === 'round') {
    const r = w / 2 - 8;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      return { cx: w / 2 + r * Math.cos(a), cy: h / 2 + r * Math.sin(a) };
    });
  }
  if (shape === 'sofa' || shape === 'couple') return Array.from({ length: n }, (_, i) => ({ cx: 24 + ((w - 48) * (i + 0.5)) / n, cy: 46 }));
  if (shape === 'chairs') return Array.from({ length: n }, (_, i) => ({ cx: 14 + ((w - 28) * (i + 0.5)) / n, cy: 26 }));
  const top = Math.ceil(n / 2);
  const row = (count: number, y: number) => Array.from({ length: count }, (_, i) => ({ cx: 14 + ((w - 28) * (i + 0.5)) / count, cy: y }));
  return [...row(top, 8), ...row(n - top, h - 8)];
}

/* ---------- auto seating ---------- */

const priority = (g: Guest) => (g.tags.includes('vip') ? 0 : g.tags.includes('elders') ? 1 : 2);

/**
 * Seat every household that has no table yet. Keeps each household together, keeps bride and groom
 * sides together, and puts VIPs and elders at the tables nearest the stage. It never overfills a table:
 * households that do not fit anywhere stay unseated so the organizer sees the shortfall.
 */
export function autoSeat(eventId: string, tables: SeatTable[], guests: Guest[], assignments: Assignments) {
  const loads = tableLoads(eventId, tables, guests, assignments);
  const order = [...tables].sort((a, b) => a.y - b.y || a.x - b.x);
  const side = new Map<string, Guest['side'] | undefined>();
  for (const l of loads.values()) side.set(l.table.id, l.parties[0]?.guest.side);
  const free = new Map([...loads].map(([id, l]) => [id, l.free]));

  const todo = partiesFor(eventId, guests)
    .filter((p) => !loads.get(assignments[seatKey(eventId, p.guest.id)] ?? '')?.parties.some((x) => x.guest.id === p.guest.id))
    .sort((a, b) => (a.guest.side === b.guest.side ? 0 : a.guest.side === 'bride' ? -1 : 1) || priority(a.guest) - priority(b.guest) || b.heads - a.heads || a.guest.name.localeCompare(b.guest.name));

  const pairs: [string, string][] = [];
  const left: Party[] = [];
  for (const p of todo) {
    const fits = order.filter((t) => (free.get(t.id) ?? 0) >= p.heads);
    const pick = fits.find((t) => side.get(t.id) === p.guest.side) ?? fits.find((t) => side.get(t.id) === undefined);
    if (!pick) { left.push(p); continue; }
    pairs.push([p.guest.id, pick.id]);
    free.set(pick.id, (free.get(pick.id) ?? 0) - p.heads);
    side.set(pick.id, p.guest.side);
  }
  return { pairs, left };
}
