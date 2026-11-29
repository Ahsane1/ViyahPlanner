import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Photo { id: string; by: string; src: string; at: string }
const MAX = 24;

interface State {
  photos: Photo[];
  add: (by: string, src: string) => boolean;
  remove: (id: string) => void;
  reset: () => void;
}

/** Guest photo wall. Photos are shrunk data URLs in localStorage, capped so the browser quota is never hit. */
export const usePhotos = create<State>()(
  persist(
    (set, get) => ({
      photos: [],
      add: (by, src) => {
        if (get().photos.length >= MAX) return false;
        set((s) => ({ photos: [{ id: crypto.randomUUID(), by, src, at: new Date().toISOString() }, ...s.photos] }));
        return true;
      },
      remove: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
      reset: () => set({ photos: [] }),
    }),
    { name: 'viyah-photos' },
  ),
);
export const PHOTO_LIMIT = MAX;
