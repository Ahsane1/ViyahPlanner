import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarBlank, MapPin } from '@phosphor-icons/react';
import { eventLabel } from '@/lib/events';
import { formatDate } from '@/lib/format';
import type { Language, WeddingEvent } from '@/types';

const addMonths = (d: Date, n: number) => {
  const r = new Date(d);
  const day = r.getDate();
  r.setDate(1);
  r.setMonth(r.getMonth() + n);
  r.setDate(Math.min(day, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return r;
};

/** Calendar-aware gap between two moments: whole years, months and days, then the clock part. */
function gap(now: Date, target: Date) {
  let months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  while (months > 0 && addMonths(now, months) > target) months--;
  const rest = Math.max(0, target.getTime() - addMonths(now, Math.max(0, months)).getTime());
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: Math.floor(rest / 86400000),
    hours: Math.floor((rest % 86400000) / 3600000),
    minutes: Math.floor((rest % 3600000) / 60000),
    seconds: Math.floor((rest % 60000) / 1000),
  };
}

const two = (n: number) => String(n).padStart(2, '0');

/** The earliest function that has not happened yet, with a live countdown. */
export function NextFunction({ events, lang }: { events: WeddingEvent[]; lang: Language }) {
  const { t } = useTranslation();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  if (!sorted.length) return null;
  const upcoming = sorted.find((e) => new Date(e.date) > now);
  const event = upcoming ?? sorted[sorted.length - 1];
  const g = upcoming ? gap(now, new Date(upcoming.date)) : null;
  const tiles = g ? ([['years', g.years], ['months', g.months], ['days', g.days]] as const) : [];

  return (
    <section aria-labelledby="next-h" className="rounded-(--radius-card) border border-line bg-paper p-6 shadow-soft">
      <h2 id="next-h" className="eyebrow !font-sans">{t('dash.upcoming')}</h2>
      <p className="mt-2 font-display text-4xl leading-tight">{eventLabel(event, t)}</p>

      {g ? (
        <div role="timer" aria-label={`${t('dash.cd.starts')} ${g.years} ${t('dash.cd.years')}, ${g.months} ${t('dash.cd.months')}, ${g.days} ${t('dash.cd.days')}`} className="mt-5">
          <div className="grid grid-cols-3 gap-3">
            {tiles.map(([k, n]) => (
              <div key={k} className="rounded-xl bg-sage-100/60 px-2 py-3 text-center">
                <p className="font-display text-4xl leading-none tabular-nums">{n}</p>
                <p className="mt-1.5 text-xs text-ink-soft">{t(`dash.cd.${k}`)}</p>
              </div>
            ))}
          </div>
          <p aria-hidden className="mt-3 text-center text-sm tabular-nums text-ink-soft" dir="ltr">
            {two(g.hours)}<span className="mx-0.5">:</span>{two(g.minutes)}<span className="mx-0.5">:</span>{two(g.seconds)}
            <span className="ms-2 text-xs">{t('dash.cd.hours')} · {t('dash.cd.minutes')} · {t('dash.cd.seconds')}</span>
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink-soft">{t('dash.cd.done')}</p>
      )}

      <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-ink-soft">
        <li className="flex items-center gap-2"><CalendarBlank size={16} aria-hidden />{formatDate(event.date, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</li>
        {event.venue && <li className="flex items-center gap-2"><MapPin size={16} aria-hidden />{event.venue}</li>}
      </ul>
    </section>
  );
}
