import { limitCardText } from '@/lib/cardLimits';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaultDesign, type CardDesign, type PaletteId } from '@/lib/cardStyles';

interface WeddingState {
  bride: string;
  groom: string;
  message: { en: string; ur: string };
  deadline: string; // yyyy-mm-dd, reply by
  weddingDate: string; // yyyy-mm-dd, shown on the card
  time: string; // HH:mm
  venue: string;
  design: CardDesign;
  customCard: string | null;
  update: (patch: Partial<Omit<WeddingState, 'update' | 'updateDesign'>>) => void;
  updateDesign: (patch: Partial<CardDesign>) => void;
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
  weddingDate: '2027-02-14',
  time: '19:00',
  venue: 'Rose Garden Banquet, Lahore',
  design: defaultDesign,
  customCard: null as string | null,
};

const legacyPalette: Record<string, PaletteId> = { sage: 'sage', blush: 'blush', ink: 'midnight' };

export const useWedding = create<WeddingState>()(
  persist(
    (set) => ({
      ...weddingDefaults,
      update: (patch) => set({ ...patch,
        ...(patch.bride !== undefined ? { bride: limitCardText(patch.bride, 'name') } : {}),
        ...(patch.groom !== undefined ? { groom: limitCardText(patch.groom, 'name') } : {}),
        ...(patch.venue !== undefined ? { venue: limitCardText(patch.venue, 'venue') } : {}),
        ...(patch.message ? { message: { en: limitCardText(patch.message.en, 'message'), ur: limitCardText(patch.message.ur, 'message') } } : {}),
      }),
      updateDesign: (patch) => set((s) => ({ design: { ...s.design, ...patch } })),
    }),
    {
      name: 'viyah-wedding',
      version: 2,
      // v0/v1 stored a single `theme` (sage | blush | ink). Carry it over as the new palette.
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Record<string, unknown>;
        const { theme, ...rest } = p;
        return { ...rest, design: { ...defaultDesign, palette: legacyPalette[String(theme)] ?? 'sage' } } as unknown as WeddingState;
      },
      // Merge the design object field by field so a design saved before a new option existed still gets that option's default.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<WeddingState>;
        return { ...current, ...p, design: { ...current.design, ...(p.design ?? {}), custom: { ...current.design.custom, ...(p.design?.custom ?? {}) } } };
      },
    },
  ),
);
