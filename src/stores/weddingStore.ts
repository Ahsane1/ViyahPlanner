import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CardTheme } from '@/types';

interface WeddingState {
  bride: string;
  groom: string;
  message: { en: string; ur: string };
  deadline: string; // yyyy-mm-dd
  theme: CardTheme;
  update: (patch: Partial<Omit<WeddingState, 'update'>>) => void;
}

/** Seed values, also used by Settings > Reset demo data. */
export const weddingDefaults = {
  bride: 'Zoya Chaudhry',
  groom: 'Ayaan Siddiqui',
  message: {
    en: 'Together with our families, we joyfully invite you to celebrate our wedding. Your presence would make these days complete.',
    ur: 'اپنے خاندانوں کے ساتھ ہم آپ کو اپنی شادی کی خوشیوں میں شرکت کی دل سے دعوت دیتے ہیں۔ آپ کی موجودگی ہماری خوشیوں کو مکمل کرے گی۔',
  },
  deadline: '2027-01-25',
  theme: 'sage' as CardTheme,
};

export const useWedding = create<WeddingState>()(
  persist(
    (set) => ({
      ...weddingDefaults,
      update: (patch) => set(patch),
    }),
    { name: 'viyah-wedding' },
  ),
);
