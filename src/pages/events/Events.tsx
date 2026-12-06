import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, MapPin, CalendarBlank } from '@phosphor-icons/react';
import { Button, EmptyState } from '@/components/ui';
import { CapacityMeter } from '@/components/shared/CapacityMeter';
import { RsvpBar } from '@/components/shared/RsvpBar';
import { useEvents } from '@/stores/eventStore';
import { useGuests } from '@/stores/guestStore';
import { useSession } from '@/stores/sessionStore';
import { useUi } from '@/stores/uiStore';
import { eventStats } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import { formatDate } from '@/lib/format';

export default function Events() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const openEventForm = useUi((s) => s.openEventForm);
  const events = useEvents((s) => s.events);
  const guests = useGuests((s) => s.guests);
  const can = useSession((s) => s.can);
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t('nav.events')}</p>
          <h1 className="mt-1 text-4xl">{t('ev.title')}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t('ev.sub')}</p>
        </div>
        {can('settings') ? <Button data-tour="event-add" onClick={() => openEventForm()}><Plus size={16} weight="bold" />{t('ev.add')}</Button> : <p className="text-xs text-ink-soft">{t('ev.readOnly')}</p>}
      </div>
      <div className="gold-rule my-6" />

      {sorted.length === 0 ? (
        <EmptyState icon={CalendarBlank} title={t('ev.title')} description={t('ev.sub')} action={can('settings') ? <Button onClick={() => openEventForm()}>{t('ev.add')}</Button> : undefined} />
      ) : (
        <ul data-tour="event-list" className="divide-y divide-line border-y border-line">
          {sorted.map((e) => {
            const s = eventStats(e, guests);
            const d = new Date(e.date);
            return (
              <li key={e.id}>
                <Link to={`/app/events/${e.id}`} className="grid gap-5 py-6 transition-colors hover:bg-paper/70 md:grid-cols-[5.5rem_1fr_1fr] md:items-center md:px-3">
                  <div className="flex items-baseline gap-2 md:block md:text-center">
                    <span className="font-display text-5xl leading-none tabular-nums">{new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'Asia/Karachi' }).format(d)}</span>
                    <span className="eyebrow block">{formatDate(e.date, lang, { month: 'short', year: 'numeric' })}</span>
                  </div>
                  <div>
                    <h2 className="font-display text-3xl">{eventLabel(e, t)}</h2>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-soft"><MapPin size={16} className="mt-0.5 shrink-0" />{e.venue}</p>
                    <p className="mt-1 text-xs text-ink-soft">{t('ev.guestsInvited', { count: s.invitedGuests })}</p>
                  </div>
                  <div className="space-y-4">
                    <CapacityMeter stats={s} />
                    <RsvpBar confirmed={s.confirmed} pending={s.pending} declined={s.declined} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
