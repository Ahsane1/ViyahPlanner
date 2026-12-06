import type { Guest, RsvpStatus, WeddingEvent } from '@/types';

export const heads = (i: { adults: number; children: number }) => i.adults + i.children;

export interface EventStats {
  invitedGuests: number;
  confirmed: number; // headcounts
  pending: number;
  declined: number;
  planned: number; // confirmed + pending: what the venue must plan for
  adultsConfirmed: number;
  childrenConfirmed: number;
  capacity: number;
  state: 'ok' | 'near' | 'over';
  overBy: number;
}

export function eventStats(event: WeddingEvent, guests: Guest[]): EventStats {
  const s = { confirmed: 0, pending: 0, declined: 0, adultsConfirmed: 0, childrenConfirmed: 0, invitedGuests: 0 };
  for (const g of guests) {
    const inv = g.invites.find((i) => i.eventId === event.id);
    if (!inv) continue;
    s.invitedGuests++;
    s[inv.status] += heads(inv);
    if (inv.status === 'confirmed') {
      s.adultsConfirmed += inv.adults;
      s.childrenConfirmed += inv.children;
    }
  }
  const planned = s.confirmed + s.pending;
  const state = planned > event.capacity ? 'over' : planned >= event.capacity * 0.9 ? 'near' : 'ok';
  return { ...s, planned, capacity: event.capacity, state, overBy: Math.max(0, planned - event.capacity) };
}

export function overallStats(guests: Guest[]) {
  // Counts are invitations (one per guest per function), so the three numbers add up to `invites`.
  const byStatus: Record<RsvpStatus, number> = { confirmed: 0, pending: 0, declined: 0 };
  let invites = 0;
  for (const g of guests) for (const i of g.invites) { byStatus[i.status]++; invites++; }
  const people = guests.reduce((n, g) => n + (g.invites[0] ? heads(g.invites[0]) : 0), 0);
  return { guests: guests.length, people, invites, ...byStatus };
}

export const guestPeople = (g: Guest) => (g.invites[0] ? heads(g.invites[0]) : 0);
