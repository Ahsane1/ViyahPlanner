import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowLeft, PencilSimple, Trash, DownloadSimple, Printer, MapPin, Clock } from '@phosphor-icons/react';
import { Button, RsvpBadge, ConfirmDialog, EmptyState, toast } from '@/components/ui';
import { CapacityMeter } from '@/components/shared/CapacityMeter';
import { RsvpBar } from '@/components/shared/RsvpBar';
import { useEvents } from '@/stores/eventStore';
import { useGuests } from '@/stores/guestStore';
import { useActivity } from '@/stores/activityStore';
import { useSession } from '@/stores/sessionStore';
import { useUi } from '@/stores/uiStore';
import { eventStats, heads } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import { exportVendorSheet } from '@/lib/csv';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import NotFound from '../NotFound';

const tab = 'border-b-2 border-transparent px-1 pb-3 text-sm text-ink-soft transition-colors data-[state=active]:border-gold-500 data-[state=active]:text-ink hover:text-ink';

export default function EventDetail() {
  const { eventId } = useParams();
  const { t } = useTranslation();
  const nav = useNavigate();
  const lang = useUi((s) => s.language);
  const { openEventForm, openGuest } = useUi();
  const { events, remove, setActive } = useEvents();
  const guests = useGuests((s) => s.guests);
  const log = useActivity((s) => s.log);
  const { user, can } = useSession();
  const [confirm, setConfirm] = useState(false);

  const event = events.find((e) => e.id === eventId);
  if (!event) return <NotFound />;
  const s = eventStats(event, guests);
  const invited = guests.filter((g) => g.invites.some((i) => i.eventId === event.id));
  const name = eventLabel(event, t);

  return (
    <div>
      <Link to="/app/events" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink print:hidden"><ArrowLeft size={16} className="rtl:-scale-x-100" />{t('ev.title')}</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-5xl">{name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-ink-soft"><Clock size={16} />{formatDate(event.date, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
          <p className="mt-1 flex items-center gap-1.5 text-ink-soft"><MapPin size={16} />{event.venue}</p>
        </div>
        {can('settings') && (
          <div className="flex gap-2 print:hidden">
            <Button variant="secondary" onClick={() => openEventForm(event.id)}><PencilSimple size={16} />{t('common.edit')}</Button>
            <Button variant="danger" onClick={() => setConfirm(true)}><Trash size={16} />{t('common.delete')}</Button>
          </div>
        )}
      </div>
      <div className="gold-rule my-6" />

      <div className="grid gap-8 md:grid-cols-2">
        <div><p className="eyebrow mb-2 !font-sans">{t('ev.capacity')}</p><CapacityMeter stats={s} /></div>
        <div><p className="eyebrow mb-2 !font-sans">{t('ev.rsvpProgress')}</p><RsvpBar confirmed={s.confirmed} pending={s.pending} declined={s.declined} /></div>
      </div>

      <Tabs.Root defaultValue="guests" className="mt-10">
        <Tabs.List className="flex gap-6 border-b border-line print:hidden" aria-label={name}>
          <Tabs.Trigger value="guests" className={tab}>{t('ev.guestList')} ({invited.length})</Tabs.Trigger>
          <Tabs.Trigger value="vendor" className={tab}>{t('ev.vendor')}</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="guests" className="pt-6">
          {invited.length === 0 ? (
            <EmptyState icon={PencilSimple} title={t('ev.noGuests')} description={t('ev.noGuestsBody')} />
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {invited.map((g) => {
                const inv = g.invites.find((i) => i.eventId === event.id)!;
                return (
                  <li key={g.id} className="flex items-center justify-between gap-4 py-3">
                    <button onClick={() => openGuest(g.id)} className="text-start">
                      <span className="block text-sm font-medium underline-offset-4 hover:underline">{g.name}</span>
                      <span className="text-xs text-ink-soft">{inv.adults} {t('drawer.adults', { count: inv.adults })}, {inv.children} {t('drawer.children', { count: inv.children })}</span>
                    </button>
                    <div className="flex items-center gap-3"><span className="text-sm tabular-nums text-ink-soft">{heads(inv)}</span><RsvpBadge status={inv.status} /></div>
                  </li>
                );
              })}
            </ul>
          )}
        </Tabs.Content>

        <Tabs.Content value="vendor" className="pt-6">
          <p className="max-w-prose text-sm text-ink-soft print:hidden">{t('ev.vendorBody')}</p>
          <section className="mt-6 max-w-xl rounded-(--radius-card) border border-line bg-paper p-6 shadow-soft">
            <p className="eyebrow">{name} · {formatDate(event.date, lang)}</p>
            <p className="mt-1 text-sm text-ink-soft">{event.venue}</p>
            <div className="gold-rule my-4" />
            <p className="text-sm text-ink-soft">{t('ev.confirmed')}</p>
            <p className="font-display text-7xl leading-none tabular-nums">{s.confirmed}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('ev.adultsKids', { adults: s.adultsConfirmed, kids: s.childrenConfirmed })}</p>
            <p className={cn('mt-5 text-sm', s.pending ? 'text-gold-700' : 'text-ink-soft')}>{t('ev.pending')}: <b className="tabular-nums">{s.pending}</b></p>
          </section>
          <div className="mt-5 flex gap-2 print:hidden">
            <Button onClick={() => { exportVendorSheet([event], guests); toast.success(t('toast.saved')); }}><DownloadSimple size={16} />{t('ev.exportSheet')}</Button>
            <Button variant="secondary" onClick={() => window.print()}><Printer size={16} />{t('ev.print')}</Button>
          </div>
        </Tabs.Content>
      </Tabs.Root>

      <ConfirmDialog
        open={confirm} onOpenChange={setConfirm} title={t('ev.deleteTitle', { name })} description={t('ev.deleteBody')}
        onConfirm={() => { remove(event.id); setActive('all'); log(user.name, 'removed', event.title); toast(t('ev.toastRemoved')); nav('/app/events'); }}
      />
    </div>
  );
}
