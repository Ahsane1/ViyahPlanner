import { useTranslation } from 'react-i18next';
import { useEvents } from '@/stores/eventStore';
import { eventLabel } from '@/lib/events';
import { cn } from '@/lib/utils';

/** Scopes the Dashboard and Guests views to one function, or all of them. */
export function EventSwitcher() {
  const { t } = useTranslation();
  const { events, activeEventId, setActive } = useEvents();
  const items = [{ id: 'all', label: t('common.all') }, ...[...events].sort((a, b) => a.date.localeCompare(b.date)).map((e) => ({ id: e.id, label: eventLabel(e, t) }))];
  return (
    <div role="tablist" aria-label={t('nav.events')} className="flex gap-1.5 overflow-x-auto px-4 py-2 lg:px-8 [scrollbar-width:none]">
      {items.map((it) => {
        const active = activeEventId === it.id;
        return (
          <button
            key={it.id}
            role="tab"
            aria-selected={active}
            onClick={() => setActive(it.id)}
            className={cn(
              'shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors',
              active ? 'border-ink bg-ink text-ivory' : 'border-line bg-paper text-ink-soft hover:border-sage-300 hover:text-ink',
            )}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
