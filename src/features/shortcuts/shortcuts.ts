import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUi } from '@/stores/uiStore';

/** `g` then a letter jumps to a page. Same table drives the help dialog. */
export const GO: { key: string; to: string; label: string }[] = [
  { key: 'd', to: '/app', label: 'nav.dashboard' },
  { key: 'g', to: '/app/guests', label: 'nav.guests' },
  { key: 'e', to: '/app/events', label: 'nav.events' },
  { key: 'i', to: '/app/invitations', label: 'nav.invitations' },
  { key: 's', to: '/app/seating', label: 'nav.seating' },
  { key: 'v', to: '/app/vendor', label: 'nav.vendor' },
  { key: 'b', to: '/app/budget', label: 'nav.budget' },
  { key: 'l', to: '/app/checklist', label: 'nav.checklist' },
  { key: 'p', to: '/app/photos', label: 'nav.photos' },
  { key: 't', to: '/app/team', label: 'nav.team' },
  { key: 'o', to: '/app/settings', label: 'nav.settings' },
  { key: 'c', to: '/checkin', label: 'nav.checkin' },
];

const typing = (el: EventTarget | null) => {
  const n = el as HTMLElement | null;
  return !!n && (['INPUT', 'TEXTAREA', 'SELECT'].includes(n.tagName) || n.isContentEditable);
};

export function useShortcuts(enabled: boolean) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!enabled) return;
    let armed = false; let timer: ReturnType<typeof setTimeout>;
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || document.querySelector('[role="dialog"]')) return;
      if (e.key === '?') { e.preventDefault(); useUi.getState().setShortcutsOpen(true); return; }
      if (e.key === '/') { e.preventDefault(); useUi.getState().setSearchOpen(true); return; }
      if (armed) {
        armed = false; clearTimeout(timer);
        const hit = GO.find((g) => g.key === e.key.toLowerCase());
        if (hit) { e.preventDefault(); navigate(hit.to); }
        return;
      }
      if (e.key.toLowerCase() === 'g') { armed = true; timer = setTimeout(() => { armed = false; }, 1200); }
    };
    window.addEventListener('keydown', on);
    return () => { window.removeEventListener('keydown', on); clearTimeout(timer); };
  }, [enabled, navigate]);
}
