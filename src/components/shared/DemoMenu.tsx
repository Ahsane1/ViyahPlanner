import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, Play, Keyboard } from '@phosphor-icons/react';
import { useUi } from '@/stores/uiStore';
import { demoGuestPath } from '@/lib/demo';

/** "Who am I showing this to?" Jumps between the four ways of using the product, and starts the guided tour. */
export function DemoMenu() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { setTour, setShortcutsOpen } = useUi();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const click = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('keydown', key); window.addEventListener('mousedown', click);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('mousedown', click); };
  }, [open]);

  const personas = [
    { to: '/app', label: t('demo.organizer'), on: pathname.startsWith('/app') && pathname !== '/app/vendor' },
    { to: demoGuestPath(), label: t('demo.guest'), on: pathname.startsWith('/rsvp') },
    { to: '/checkin', label: t('demo.door'), on: pathname.startsWith('/checkin') },
    { to: '/app/vendor', label: t('demo.vendor'), on: pathname === '/app/vendor' },
  ];
  const item = 'flex w-full items-center gap-2 rounded px-3 py-2 text-start text-sm hover:bg-sage-100';

  return (
    <div ref={box} className="fixed bottom-4 end-4 z-40 flex flex-col items-end print:hidden">
      {open && (
        <div role="menu" className="mb-2 w-60 rounded-(--radius-card) border border-line bg-paper p-2 text-ink shadow-lift">
          <p className="px-3 pb-1 pt-2 text-xs font-semibold text-ink-soft">{t('demo.viewAs')}</p>
          {personas.map((p) => <Link key={p.label} role="menuitem" to={p.to} className={item + (p.on ? ' bg-sage-100 font-medium' : '')} aria-current={p.on ? 'page' : undefined}>{p.label}</Link>)}
          <div className="my-1 h-px bg-line" />
          <button role="menuitem" className={item} onClick={() => { setOpen(false); setTour(0); }}><Play size={16} weight="fill" />{t('demo.tour')}</button>
          <button role="menuitem" className={item} onClick={() => { setOpen(false); setShortcutsOpen(true); }}><Keyboard size={16} />{t('demo.keys')}</button>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-ivory shadow-lift ring-1 ring-gold-500/60 hover:bg-sage-700">
        <Compass size={18} />{t('demo.button')}
      </button>
    </div>
  );
}
