import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useActivity } from './activityStore';
import { useSession } from './sessionStore';
import i18n from '@/i18n';

export interface FixedCost { id: string; label: string; amount: number }
export interface Gift { id: string; from: string; amount: number; eventId?: string; note?: string; thanked: boolean; at: string }

const seedPrices: Record<string, number> = { 'ev-dholki': 1800, 'ev-mehndi': 2400, 'ev-baraat': 3600, 'ev-walima': 3000 };
const seedFixed: FixedCost[] = [
  { id: 'c1', label: 'Hall and decor', amount: 650000 },
  { id: 'c2', label: 'Photography and video', amount: 220000 },
  { id: 'c3', label: 'Bridal wear and salon', amount: 480000 },
];
const seedGifts: Gift[] = [
  { id: 'gf1', from: 'Chaudhry Tariq Mahmood', amount: 50000, eventId: 'ev-baraat', note: 'Envelope at the stage', thanked: false, at: '2027-02-13T22:10:00+05:00' },
  { id: 'gf2', from: 'Sadia Jameel', amount: 15000, eventId: 'ev-mehndi', thanked: true, at: '2027-02-12T21:30:00+05:00' },
];

interface BudgetState {
  pricePerHead: Record<string, number>;
  fixed: FixedCost[];
  gifts: Gift[];
  setPrice: (eventId: string, v: number) => void;
  addFixed: (label: string, amount: number) => void;
  removeFixed: (id: string) => void;
  restoreFixed: (c: FixedCost) => void;
  addGift: (g: Omit<Gift, 'id' | 'at' | 'thanked'>) => void;
  toggleThanked: (id: string) => void;
  removeGift: (id: string) => void;
  restoreGift: (g: Gift) => void;
  reset: () => void;
}

const note = (what: string) => useActivity.getState().log(useSession.getState().user.name, 'planned', `${i18n.t('budget.title')}: ${what}`);

export const useBudget = create<BudgetState>()(
  persist(
    (set) => ({
      pricePerHead: seedPrices, fixed: seedFixed, gifts: seedGifts,
      setPrice: (eventId, v) => set((s) => ({ pricePerHead: { ...s.pricePerHead, [eventId]: Math.max(0, v) } })),
      addFixed: (label, amount) => { set((s) => ({ fixed: [...s.fixed, { id: crypto.randomUUID(), label, amount }] })); note(label); },
      removeFixed: (id) => set((s) => ({ fixed: s.fixed.filter((c) => c.id !== id) })),
      restoreFixed: (c) => set((s) => ({ fixed: [...s.fixed, c] })),
      addGift: (g) => { set((s) => ({ gifts: [{ ...g, id: crypto.randomUUID(), at: new Date().toISOString(), thanked: false }, ...s.gifts] })); note(g.from); },
      toggleThanked: (id) => set((s) => ({ gifts: s.gifts.map((g) => (g.id === id ? { ...g, thanked: !g.thanked } : g)) })),
      removeGift: (id) => set((s) => ({ gifts: s.gifts.filter((g) => g.id !== id) })),
      restoreGift: (g) => set((s) => ({ gifts: [g, ...s.gifts] })),
      reset: () => set({ pricePerHead: seedPrices, fixed: seedFixed, gifts: seedGifts }),
    }),
    { name: 'viyah-budget' },
  ),
);
