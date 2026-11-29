import { useEffect, useMemo, useState } from 'react';
import * as D from '@radix-ui/react-dialog';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MagnifyingGlass, User, CalendarBlank, ShieldCheck } from '@phosphor-icons/react';
import { useUi } from '@/stores/uiStore';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useSession } from '@/stores/sessionStore';
import { eventLabel } from '@/lib/events';
import { cn } from '@/lib/utils';

interface Hit { key: string; group: string; label: string; hint?: string; Icon: typeof User; run: () => void }

export function GlobalSearch() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const { searchOpen, setSearchOpen, openGuest } = useUi();
  const guests = useGuests((s) => s.guests);
  const events = useEvents((s) => s.events);
  const people = useSession((s) => s.people);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);

  useEffect(() => { if (!searchOpen) { setQ(''); setIdx(0); } }, [searchOpen]);

  const hits = useMemo<Hit[]>(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const close = () => setSearchOpen(false);
    const g: Hit[] = guests
      .filter((x) => `${x.name} ${x.household ?? ''} ${x.phone ?? ''}`.toLowerCase().includes(s)).slice(0, 6)
      .map((x) => ({ key: x.id, group: t('common.guestsGroup'), label: x.name, hint: x.household, Icon: User, run: () => { close(); openGuest(x.id); } }));
    const e: Hit[] = events
      .filter((x) => `${eventLabel(x, t)} ${x.title} ${x.venue}`.toLowerCase().includes(s))
      .map((x) => ({ key: x.id, group: t('common.eventsGroup'), label: eventLabel(x, t), hint: x.venue, Icon: CalendarBlank, run: () => { close(); nav(`/app/events/${x.id}`); } }));
    const o: Hit[] = people
      .filter((x) => x.name.toLowerCase().includes(s))
      .map((x) => ({ key: x.name, group: t('common.organizersGroup'), label: x.name, hint: x.role === 'owner' ? t('common.owner') : t('common.coOrganizer'), Icon: ShieldCheck, run: () => { close(); nav('/app/team'); } }));
    return [...g, ...e, ...o];
  }, [q, guests, events, people, t, nav, openGuest, setSearchOpen]);

  const onKey = (ev: React.KeyboardEvent) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); setIdx((i) => Math.min(i + 1, hits.length - 1)); }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    if (ev.key === 'Enter') hits[idx]?.run();
  };

  return (
    <D.Root open={searchOpen} onOpenChange={setSearchOpen}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] animate-fade-in" />
        <D.Content className="fixed left-1/2 top-[12vh] z-50 w-[min(92vw,34rem)] -translate-x-1/2 overflow-hidden rounded-(--radius-card) bg-paper shadow-lift animate-fade-in">
          <D.Title className="sr-only">{t('common.search')}</D.Title>
          <D.Description className="sr-only">{t('common.searchHint')}</D.Description>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <MagnifyingGlass size={20} className="text-ink-soft" />
            <input
              autoFocus value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }} onKeyDown={onKey}
              placeholder={t('common.searchHint')} aria-label={t('common.search')}
              className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft/70"
            />
          </div>
          <div className="max-h-[50vh] overflow-y-auto p-2">
            {q.trim() && hits.length === 0 && <p className="px-3 py-6 text-center text-sm text-ink-soft">{t('common.notFound')}</p>}
            {hits.map((h, i) => (
              <div key={h.key + h.group}>
                {(i === 0 || hits[i - 1].group !== h.group) && <p className="eyebrow px-3 pb-1 pt-3">{h.group}</p>}
                <button
                  onClick={h.run} onMouseEnter={() => setIdx(i)}
                  className={cn('flex w-full items-center gap-3 rounded-(--radius-control) px-3 py-2.5 text-start', i === idx ? 'bg-sage-100' : 'hover:bg-sage-100/60')}
                >
                  <h.Icon size={18} weight="light" className="shrink-0 text-sage-700" />
                  <span className="min-w-0 flex-1 truncate text-sm">{h.label}</span>
                  {h.hint && <span className="max-w-[45%] truncate text-xs text-ink-soft">{h.hint}</span>}
                </button>
              </div>
            ))}
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
