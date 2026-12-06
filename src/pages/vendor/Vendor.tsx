import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { DownloadSimple, Lock, Printer, ForkKnife, Bed } from '@phosphor-icons/react';
import { Button, EmptyState, toast } from '@/components/ui';
import { useEvents } from '@/stores/eventStore';
import { useGuests } from '@/stores/guestStore';
import { eventStats, heads } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import { exportVendorSheet } from '@/lib/csv';
import { formatDate } from '@/lib/format';
import { useUi } from '@/stores/uiStore';

/** Read-only numbers for the caterer and venue: nothing here can be edited, which is the point. */
export default function Vendor() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const events = useEvents((s) => s.events);
  const guests = useGuests((s) => s.guests);
  const sorted = useMemo(() => [...events].sort((a, b) => a.date.localeCompare(b.date)), [events]);

  if (!sorted.length) return <EmptyState icon={ForkKnife} title={t('vendor.title')} description={t('seat.noEvents')} />;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t('nav.vendor')}</p>
          <h1 className="mt-1 text-4xl sm:text-5xl">{t('vendor.title')}</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('vendor.sub')}</p>
        </div>
        <div data-tour="vendor-actions" className="flex gap-2 print:hidden">
          <Button onClick={() => { exportVendorSheet(sorted, guests); toast.success(t('toast.saved')); }}><DownloadSimple size={16} />{t('ev.exportSheet')}</Button>
          <Button variant="ghost" onClick={() => window.print()}><Printer size={16} />{t('ev.print')}</Button>
        </div>
      </div>
      <div className="gold-rule my-6" />
      <p className="mb-8 flex items-center gap-2 rounded-(--radius-control) bg-gold-100 px-3 py-2 text-sm text-gold-700"><Lock size={16} weight="bold" />{t('vendor.readonly')}</p>

      <div className="space-y-12">
        {sorted.map((e) => {
          const s = eventStats(e, guests);
          const notes = guests.flatMap((g) => {
            const i = g.invites.find((x) => x.eventId === e.id);
            return i && i.status === 'confirmed' && g.dietary ? [{ g, i }] : [];
          });
          const stay = guests.filter((g) => g.needsStay && g.invites.some((i) => i.eventId === e.id && i.status === 'confirmed')).length;
          return (
            <section key={e.id} className="break-inside-avoid border-t border-gold-500/50 pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h2 className="text-3xl">{eventLabel(e, t)}</h2>
                <p className="text-sm text-ink-soft">{formatDate(e.date, lang, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}</p>
              </div>
              <p className="text-sm text-ink-soft">{e.venue}</p>

              <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
                <div><dt className="text-xs uppercase tracking-wider text-ink-soft rtl:tracking-normal">{t('vendor.confirmed')}</dt><dd className="font-display text-5xl">{s.confirmed}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-ink-soft rtl:tracking-normal">{t('vendor.adults')}</dt><dd className="font-display text-4xl">{s.adultsConfirmed}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-ink-soft rtl:tracking-normal">{t('vendor.children')}</dt><dd className="font-display text-4xl">{s.childrenConfirmed}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-ink-soft rtl:tracking-normal">{t('vendor.pending')}</dt><dd className="font-display text-4xl text-gold-700">{s.pending}</dd></div>
              </dl>
              <p className="mt-3 text-sm text-ink-soft">{t('vendor.planFor', { planned: s.planned, cap: e.capacity })}{stay > 0 && <span className="ms-3 inline-flex items-center gap-1"><Bed size={14} />{t('vendor.stay', { count: stay })}</span>}</p>

              <h3 className="mt-6 text-xl">{t('vendor.dietary')}</h3>
              {notes.length === 0 ? <p className="mt-1 text-sm text-ink-soft">{t('vendor.noDietary')}</p> : (
                <ul className="mt-2 divide-y divide-line border-y border-line text-sm">
                  {notes.map(({ g, i }) => (
                    <li key={g.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5">
                      <span><span className="font-medium">{g.name}</span> <span className="text-ink-soft">({t('rsvp.people', { count: heads(i) })})</span></span>
                      <span className="text-ink">{g.dietary}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
