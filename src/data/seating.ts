import type { SeatTable } from '@/types';
import { seedGuests } from './guests';
import { autoSeat, gridPositions, partiesFor, seatKey, type Assignments } from '@/lib/seating';

/*
 * Seed plans, chosen to show every state the planner can be in:
 *  - Dholki: no tables yet (empty state)
 *  - Mehndi: partly seated, plenty of room
 *  - Baraat: mostly seated, with one table deliberately over capacity
 *  - Walima: too few tables for the guest list (seats short of headcount)
 */
const make = (eventId: string, count: number, seats: number): SeatTable[] =>
  gridPositions(count, 'round').map((p, i) => ({ id: `${eventId}-t${i + 1}`, eventId, name: `Table ${i + 1}`, capacity: seats, shape: 'round', ...p }));

const tables: SeatTable[] = [...make('ev-mehndi', 9, 10), ...make('ev-baraat', 12, 10), ...make('ev-walima', 5, 10)];
const assignments: Assignments = {};

for (const [eventId, share] of [['ev-mehndi', 0.7], ['ev-baraat', 0.85], ['ev-walima', 1]] as const) {
  const evTables = tables.filter((t) => t.eventId === eventId);
  const parties = partiesFor(eventId, seedGuests);
  const subset = new Set(parties.slice(0, Math.ceil(parties.length * share)).map((p) => p.guest.id));
  const { pairs } = autoSeat(eventId, evTables, seedGuests.filter((g) => subset.has(g.id)), {});
  for (const [guestId, tableId] of pairs) assignments[seatKey(eventId, guestId)] = tableId;
}

// Overbook Baraat table 1 on purpose: squeeze in a household that does not fit.
{
  const t1 = tables.find((t) => t.id === 'ev-baraat-t1')!;
  const taken = Object.entries(assignments).filter(([k]) => k.startsWith('ev-baraat:'));
  const used = taken.filter(([, id]) => id === t1.id).reduce((n, [k]) => n + (partiesFor('ev-baraat', seedGuests).find((p) => p.guest.id === k.split(':')[1])?.heads ?? 0), 0);
  const extra = partiesFor('ev-baraat', seedGuests).find((p) => !assignments[seatKey('ev-baraat', p.guest.id)] && p.heads > t1.capacity - used);
  if (extra) assignments[seatKey('ev-baraat', extra.guest.id)] = t1.id;
}

export const seedTables = tables;
export const seedAssignments = assignments;
