import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, UploadSimple, CalendarPlus, WarningCircle, ArrowRight } from '@phosphor-icons/react';
import { Button, Skeleton } from '@/components/ui';
import { RsvpDonut } from '@/components/shared/RsvpDonut';
import { CapacityMeter } from '@/components/shared/CapacityMeter';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useActivity } from '@/stores/activityStore';
import { useSession } from '@/stores/sessionStore';
import { useUi } from '@/stores/uiStore';
import { useFakeLoading } from '@/hooks/useFakeLoading';
import { eventStats, overallStats } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import { daysUntil, formatDate, timeAgo } from '@/lib/format';
import { findAllDuplicatePairs } from '@/lib/duplicates';
import { activityText } from '@/lib/activity';
import type { RsvpStatus } from '@/types';

const dot: Record<RsvpStatus, string> = { confirmed: 'bg-sage-600', pending: 'bg-gold-500', declined: 'bg-terracotta-600' };

export default function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const loading = useFakeLoading(400);
  const lang = useUi((s) => s.language);
  const { openGuestForm, openEventForm } = useUi();
  const { guests, dismissed } = useGuests();
  const { events, activeEventId } = useEvents();
  const items = useActivity((s) => s.items);
  const user = useSession((s) => s.user);
  const can = useSession((s) => s.can);

  const scopedEvents = activeEventId === 'all' ? events : events.filter((e) => e.id === activeEventId);
    const totals = useMemo(() => {
    if (activeEventId === 'all') return overallStats(guests);
    const inv = guests.flatMap((g) => g.invites).filter((i) => i.eventId === activeEventId);
    const count = (st: RsvpStatus) => inv.filter((i) => i.status === st).length;
    return { guests: inv.length, people: inv.reduce((n, i) => n + i.adults + i.children, 0), invites: inv.length, confirmed: count('confirmed'), pending: count('pending'), declined: count('declined') };
  }, [guests, events, activeEventId]);
  const dupes = findAllDuplicatePairs(guests, dismissed).length;
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const next = sorted.find((e) => daysUntil(e.date) >= 0) ?? sorted[sorted.length - 1];
  const nextDays = next ? daysUntil(next.date) : 0;

  if (loading) return (
    <div className="space-y-6"><Skeleton className="h-10 w-80" /><Skeleton className="h-64 w-full" /><div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div></div>
  );

  return (
    <div className="space-y-12">
      <header>
        <p className="eyebrow">{t('dash.title')}</p>
        <h1 className="mt-1 text-4xl sm:text-5xl">{t('dash.greeting', { name: user.name.split(' ')[0] })}</h1>
        <p className="mt-2 text-ink-soft">{t('dash.sub')}</p>
        <div className="gold-rule mt-6 max-w-md" />
      </header>

      {/* RSVP overview: one open panel with hairline dividers, not a row of identical cards */}
      <section aria-labelledby="rsvp-h" className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
        <div className="relative mx-auto">
          <RsvpDonut confirmed={totals.confirmed} pending={totals.pending} declined={totals.declined} />
          <div className="absolute inset-0 grid place-items-center text-center">
            <div><p className="font-display text-5xl leading-none tabular-nums">{totals.guests}</p><p className="mt-1 max-w-24 text-xs text-ink-soft">{t('dash.invitations')}</p></div>
          </div>
        </div>
        <div>
          <h2 id="rsvp-h" className="sr-only">{t('dash.responses')}</h2>
          <p className="text-sm text-ink-soft">{t('dash.peopleTotal', { invites: totals.invites, people: totals.people })}</p>
          <dl className="mt-3 grid grid-cols-3 divide-x divide-line rtl:divide-x-reverse border-y border-line">
            {(['confirmed', 'pending', 'declined'] as RsvpStatus[]).map((s) => (
              <div key={s} className="px-4 py-5 first:ps-0">
                <dt className="flex items-center gap-2 text-sm text-ink-soft"><span className={`h-2.5 w-2.5 rounded-full ${dot[s]}`} />{t(`status.${s}`)}</dt>
                <dd className="mt-1 font-display text-5xl tabular-nums">{totals[s]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-ink-soft">{t('dash.invNote')}</p>
        </div>
      </section>

      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="ev-h">
          <h2 id="ev-h" className="text-3xl">{t('dash.byEvent')}</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {[...scopedEvents].sort((a, b) => a.date.localeCompare(b.date)).map((e) => {
              const s = eventStats(e, guests);
              return (
                <li key={e.id} className="py-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <Link to={`/app/events/${e.id}`} className="font-display text-2xl underline-offset-4 hover:underline">{eventLabel(e, t)}</Link>
                    <span className="text-xs text-ink-soft">{formatDate(e.date, lang, { day: 'numeric', month: 'short' })} · {t('ev.guestsInvited', { count: s.invitedGuests })}</span>
                  </div>
                  <CapacityMeter stats={s} className="mt-3" />
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="space-y-10">
          {next && (
            <section aria-labelledby="next-h" className="border-s-2 border-gold-500 ps-5">
              <h2 id="next-h" className="eyebrow !font-sans">{t('dash.upcoming')}</h2>
              <p className="mt-1 font-display text-4xl">{eventLabel(next, t)}</p>
              <p className="text-ink-soft">{nextDays > 0 ? t('dash.days', { count: nextDays }) : nextDays === 0 ? t('dash.todayEvent') : t('dash.past')}</p>
              <p className="mt-1 text-sm text-ink-soft">{formatDate(next.date, lang, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}</p>
              <p className="text-sm text-ink-soft">{next.venue}</p>
            </section>
          )}
          <section aria-labelledby="qa-h">
            <h2 id="qa-h" className="text-3xl">{t('dash.quick')}</h2>
            <div className="mt-3 flex flex-col items-start gap-2">
              <Button onClick={() => openGuestForm()}><Plus size={16} weight="bold" />{t('guests.add')}</Button>
              <Button variant="secondary" onClick={() => navigate('/app/guests')}><UploadSimple size={16} />{t('guests.import')}</Button>
              {can('settings') && <Button variant="secondary" onClick={() => openEventForm()}><CalendarPlus size={16} />{t('ev.add')}</Button>}
              {dupes > 0 && <Link to="/app/guests" className="inline-flex items-center gap-2 text-sm font-medium text-gold-700 underline underline-offset-4"><WarningCircle size={16} weight="bold" />{t('dash.reviewDupes')} ({dupes})</Link>}
            </div>
          </section>
        </aside>
      </div>

      <section aria-labelledby="act-h">
        <h2 id="act-h" className="text-3xl">{t('dash.activity')}</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {items.slice(0, 7).map((a) => (
            <li key={a.id} className="flex items-baseline justify-between gap-4 py-3 text-sm">
              <span>{activityText(a, t)}</span>
              <time dateTime={a.at} className="shrink-0 text-xs text-ink-soft">{timeAgo(a.at, lang)}</time>
            </li>
          ))}
        </ul>
        <Link to="/app/guests" className="mt-4 inline-flex items-center gap-1 text-sm text-sage-700 underline underline-offset-4">{t('guests.title')} <ArrowRight size={14} className="rtl:-scale-x-100" /></Link>
      </section>
    </div>
  );
}
