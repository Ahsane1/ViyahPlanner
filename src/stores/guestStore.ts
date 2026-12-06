import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Guest } from '@/types';
import { seedGuests } from '@/data/guests';
import { useActivity } from './activityStore';
import { useSession } from './sessionStore';

interface GuestState {
  guests: Guest[];
  /** Pair keys the organizer marked as 'not a duplicate'. */
  dismissed: string[];
  dismissPair: (key: string) => void;
  add: (g: Guest) => void;
  update: (id: string, patch: Partial<Guest>) => void;
  remove: (id: string) => void;
  merge: (keepId: string, dropId: string) => void;
  /** Fold a not-yet-saved guest into an existing one (used by the duplicate prompt). */
  absorb: (keepId: string, incoming: Guest) => void;
  addMany: (gs: Guest[]) => void;
  /** Guest-facing RSVP submit. Logged under the guest's own name, not the organizer's. */
  respond: (id: string, data: Pick<Guest, 'invites' | 'dietary' | 'needsStay' | 'plusOne'>) => void;
  /** Mark an invitation link as shared, or a reminder as sent. */
  stamp: (id: string, key: 'sentAt' | 'remindedAt') => void;
  reset: () => void;
}

const actor = () => useSession.getState().user.name;
const log = useActivity.getState;

/** Every mutation writes to the activity log, so the dashboard feed and roles module stay honest. */
export const useGuests = create<GuestState>()(
  persist(
    (set, get) => ({
      guests: seedGuests,
      dismissed: [],
      dismissPair: (key) => set((s) => ({ dismissed: [...s.dismissed, key] })),
      add: (g) => {
        set((s) => ({ guests: [g, ...s.guests] }));
        log().log(actor(), 'added', g.name);
      },
      update: (id, patch) => {
        const g = get().guests.find((x) => x.id === id);
        set((s) => ({ guests: s.guests.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
        if (g) log().log(actor(), 'edited', g.name);
      },
      remove: (id) => {
        const g = get().guests.find((x) => x.id === id);
        set((s) => ({ guests: s.guests.filter((x) => x.id !== id) }));
        if (g) log().log(actor(), 'removed', g.name);
      },
      merge: (keepId, dropId) => {
        const { guests } = get();
        const keep = guests.find((g) => g.id === keepId);
        const drop = guests.find((g) => g.id === dropId);
        if (!keep || !drop) return;
        set({
          guests: guests
            .filter((g) => g.id !== dropId)
            .map((g) =>
              g.id === keepId
                ? {
                    ...g,
                    tags: [...new Set([...g.tags, ...drop.tags])],
                    invites: [...g.invites, ...drop.invites.filter((i) => !g.invites.some((x) => x.eventId === i.eventId))],
                  }
                : g,
            ),
        });
        log().log(actor(), 'merged', `${drop.name} into ${keep.name}`);
      },
      absorb: (keepId, incoming) => {
        const keep = get().guests.find((g) => g.id === keepId);
        if (!keep) return;
        set((s) => ({
          guests: s.guests.map((g) =>
            g.id === keepId
              ? {
                  ...g,
                  tags: [...new Set([...g.tags, ...incoming.tags])],
                  invites: [...g.invites, ...incoming.invites.filter((i) => !g.invites.some((x) => x.eventId === i.eventId))],
                }
              : g,
          ),
        }));
        log().log(actor(), 'merged', `${incoming.name} into ${keep.name}`);
      },
      addMany: (gs) => {
        set((s) => ({ guests: [...gs, ...s.guests] }));
        log().log(actor(), 'added', `${gs.length} guests (import)`);
      },
      respond: (id, data) => {
        const g = get().guests.find((x) => x.id === id);
        if (!g) return;
        set((s) => ({ guests: s.guests.map((x) => (x.id === id ? { ...x, ...data, respondedAt: new Date().toISOString() } : x)) }));
        log().log(g.name, 'responded', g.name);
      },
      stamp: (id, key) => {
        const g = get().guests.find((x) => x.id === id);
        if (!g) return;
        set((s) => ({ guests: s.guests.map((x) => (x.id === id ? { ...x, [key]: new Date().toISOString() } : x)) }));
        log().log(actor(), key === 'sentAt' ? 'sent' : 'reminded', g.name);
      },
      reset: () => set({ guests: seedGuests, dismissed: [] }),
    }),
    { name: 'viyah-guests' },
  ),
);
