import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Arrival { count: number; at: string }

interface CheckinState {
  /** key = `${eventId}:${guestId}` */
  arrivals: Record<string, Arrival>;
  checkIn: (eventId: string, guestId: string, count: number) => void;
  undo: (eventId: string, guestId: string) => void;
  clearAll: () => void;
}

export const useCheckin = create<CheckinState>()(
  persist(
    (set) => ({
      arrivals: {},
      checkIn: (e, g, count) => set((s) => ({ arrivals: { ...s.arrivals, [`${e}:${g}`]: { count, at: new Date().toISOString() } } })),
      undo: (e, g) => set((s) => { const { [`${e}:${g}`]: _, ...rest } = s.arrivals; return { arrivals: rest }; }),
      clearAll: () => set({ arrivals: {} }),
    }),
    { name: 'viyah-checkin' },
  ),
);
