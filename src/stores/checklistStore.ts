import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useActivity } from './activityStore';
import { useSession } from './sessionStore';
import i18n from '@/i18n';

export interface Task { id: string; title: string; owner: string; due: string; done: boolean }

const seed: Task[] = [
  { id: 'k1', title: 'Book the Baraat hall', owner: 'Farah Chaudhry', due: '2026-12-05', done: true },
  { id: 'k2', title: 'Confirm caterer and tasting date', owner: 'Hamza Chaudhry', due: '2026-12-20', done: false },
  { id: 'k3', title: 'Finalise invitation card and print', owner: 'Sana Malik', due: '2026-12-28', done: false },
  { id: 'k4', title: 'Send invitation links on WhatsApp', owner: 'Farah Chaudhry', due: '2027-01-05', done: false },
  { id: 'k5', title: 'Book DJ and dholki singers', owner: 'Bilal Siddiqui', due: '2027-01-10', done: false },
  { id: 'k6', title: 'Chase pending RSVPs', owner: 'Sana Malik', due: '2027-01-25', done: false },
  { id: 'k7', title: 'Give final headcount to caterer', owner: 'Hamza Chaudhry', due: '2027-02-01', done: false },
  { id: 'k8', title: 'Print place cards and seating chart', owner: 'Farah Chaudhry', due: '2027-02-08', done: false },
];

interface State {
  tasks: Task[];
  add: (title: string, owner: string, due: string) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  restore: (t: Task) => void;
  reset: () => void;
}

const note = (what: string) => useActivity.getState().log(useSession.getState().user.name, 'planned', `${i18n.t('check.title')}: ${what}`);

export const useChecklist = create<State>()(
  persist(
    (set, get) => ({
      tasks: seed,
      add: (title, owner, due) => { set((s) => ({ tasks: [...s.tasks, { id: crypto.randomUUID(), title, owner, due, done: false }] })); note(title); },
      toggle: (id) => {
        const t = get().tasks.find((x) => x.id === id);
        set((s) => ({ tasks: s.tasks.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }));
        if (t && !t.done) note(t.title);
      },
      remove: (id) => set((s) => ({ tasks: s.tasks.filter((x) => x.id !== id) })),
      restore: (t) => set((s) => ({ tasks: [...s.tasks, t] })),
      reset: () => set({ tasks: seed }),
    }),
    { name: 'viyah-checklist' },
  ),
);
