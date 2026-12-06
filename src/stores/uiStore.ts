import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '@/types';

interface UiState {
  language: Language;
  setLanguage: (l: Language) => void;
  /** Standard or large text, for older relatives. Scales the whole interface. */
  textSize: 'standard' | 'large';
  setTextSize: (v: 'standard' | 'large') => void;
  /** Demo only: fake other people replying while you work. */
  simulateLive: boolean;
  setSimulateLive: (v: boolean) => void;
  /** Soft sound and vibration on check-in. */
  feedback: boolean;
  setFeedback: (v: boolean) => void;
  /** Guided demo: current step, or null when not running. Not persisted. */
  tour: number | null;
  setTour: (v: number | null) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (v: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  /** Floating organizer menu: expanded panel (true) or minimized round button (false). */
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  /** Guest profile drawer, opened from anywhere. */
  selectedGuestId: string | null;
  openGuest: (id: string | null) => void;
  /** Add / edit dialogs are global so the dashboard, table and drawer can all trigger them. */
  guestForm: { open: boolean; guestId?: string };
  openGuestForm: (guestId?: string) => void;
  closeGuestForm: () => void;
  eventForm: { open: boolean; eventId?: string };
  openEventForm: (eventId?: string) => void;
  closeEventForm: () => void;
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      language: 'en',
      setLanguage: (language) => set({ language }),
      textSize: 'standard',
      setTextSize: (textSize) => set({ textSize }),
      simulateLive: false,
      setSimulateLive: (simulateLive) => set({ simulateLive }),
      feedback: true,
      setFeedback: (feedback) => set({ feedback }),
      tour: null,
      setTour: (tour) => set({ tour }),
      shortcutsOpen: false,
      setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
      sidebarOpen: false,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      menuOpen: typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
      setMenuOpen: (menuOpen) => set({ menuOpen }),
      searchOpen: false,
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      selectedGuestId: null,
      openGuest: (selectedGuestId) => set({ selectedGuestId }),
      guestForm: { open: false },
      openGuestForm: (guestId) => set({ guestForm: { open: true, guestId } }),
      closeGuestForm: () => set({ guestForm: { open: false } }),
      eventForm: { open: false },
      openEventForm: (eventId) => set({ eventForm: { open: true, eventId } }),
      closeEventForm: () => set({ eventForm: { open: false } }),
    }),
    { name: 'viyah-ui', partialize: (s) => ({ language: s.language, textSize: s.textSize, simulateLive: s.simulateLive, feedback: s.feedback, menuOpen: s.menuOpen }) },
  ),
);
