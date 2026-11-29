import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Activity } from '@/types';
import { seedActivity } from '@/data/activity';

interface ActivityState {
  items: Activity[];
  log: (actor: string, action: Activity['action'], target: string) => void;
}

export const useActivity = create<ActivityState>()(
  persist(
    (set) => ({
      items: seedActivity,
      log: (actor, action, target) =>
        set((s) => ({
          items: [{ id: crypto.randomUUID(), actor, action, target, at: new Date().toISOString() }, ...s.items].slice(0, 200),
        })),
    }),
    { name: 'viyah-activity' },
  ),
);
