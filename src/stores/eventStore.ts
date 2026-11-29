import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WeddingEvent } from '@/types';
import { seedEvents } from '@/data/events';

interface EventState {
  events: WeddingEvent[];
  activeEventId: string | 'all';
  setActive: (id: string | 'all') => void;
  add: (e: WeddingEvent) => void;
  update: (id: string, patch: Partial<WeddingEvent>) => void;
  remove: (id: string) => void;
}

export const useEvents = create<EventState>()(
  persist(
    (set) => ({
      events: seedEvents,
      activeEventId: 'all',
      setActive: (id) => set({ activeEventId: id }),
      add: (e) => set((s) => ({ events: [...s.events, e] })),
      update: (id, patch) => set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
      remove: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
    }),
    { name: 'viyah-events' },
  ),
);
