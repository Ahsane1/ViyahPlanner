import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type HelpCategory = 'bug' | 'design' | 'content' | 'other';
export interface Ticket { id: string; name: string; email: string; category: HelpCategory; message: string; createdAt: string }

interface State {
  tickets: Ticket[];
  submit: (t: Omit<Ticket, 'id' | 'createdAt'>) => string;
  withdraw: (id: string) => void;
}

/** Complaints stay on this device: the project has no backend. Not shared data, so no activity-log entry. */
export const useHelp = create<State>()(
  persist(
    (set, get) => ({
      tickets: [],
      submit: (t) => {
        const id = `VP-${String(1000 + get().tickets.length + 1)}`;
        set((s) => ({ tickets: [{ ...t, id, createdAt: new Date().toISOString() }, ...s.tickets] }));
        return id;
      },
      withdraw: (id) => set((s) => ({ tickets: s.tickets.filter((x) => x.id !== id) })),
    }),
    { name: 'viyah-help' },
  ),
);
