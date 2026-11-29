import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MagnifyingGlass, QrCode, Check, ArrowCounterClockwise, WarningCircle } from '@phosphor-icons/react';
import { Stepper, toast } from '@/components/ui';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useCheckin } from '@/stores/checkinStore';
import { eventStats, heads } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import { findByToken, tokenFromScan } from '@/lib/invite';
import { successFeedback } from '@/lib/feedback';
import { cn } from '@/lib/utils';
import type { Guest, WeddingEvent } from '@/types';

const ScanDialog = lazy(() => import('@/features/checkin/ScanDialog'));
const key = 'rounded-full border px-5 py-2.5 text-base transition-colors';

function GuestRow({ guest, event }: { guest: Guest; event: WeddingEvent }) {
  const { t } = useTranslation();
  const inv = guest.invites.find((i) => i.eventId === event.id);
  const arrival = useCheckin((s) => s.arrivals[`${event.id}:${guest.id}`]);
  const { checkIn, undo } = useCheckin();
  const expected = inv ? heads(inv) : 1;
  const [n, setN] = useState(inv && inv.status === 'confirmed' ? expected : 1);
  const warn = !inv ? t('chk.notInvited') : inv.status !== 'confirmed' ? t('chk.notConfirmed') : null;

  return (
    <li className={cn('rounded-(--radius-card) p-4', arrival ? 'bg-sage-600/25 ring-1 ring-sage-300/60' : 'bg-ivory/10 ring-1 ring-ivory/15')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-2xl font-medium">{guest.name}</p>
          <p className="text-base text-ivory/70">{guest.household}{inv && ` · ${t('chk.expected', { n: expected })}`}</p>
          {warn && <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-gold-500/25 px-3 py-1 text-sm font-medium text-gold-100"><WarningCircle size={16} weight="bold" />{warn}</p>}
        </div>
        {arrival ? (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 text-xl font-semibold text-sage-300"><Check size={24} weight="bold" />{t('chk.checkedIn')} · {arrival.count}</span>
            <button onClick={() => undo(event.id, guest.id)} className="inline-flex h-12 items-center gap-2 rounded-(--radius-control) border border-ivory/30 px-4 text-base hover:bg-ivory/10"><ArrowCounterClockwise size={18} />{t('chk.undo')}</button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <div className="text-center"><p className="mb-1 text-xs text-ivory/70">{t('chk.people')}</p><div className="[&_button]:border-ivory/40 [&_button]:text-ivory [&_button:hover]:bg-ivory/10 [&_span]:text-lg"><Stepper label={t('chk.people')} min={1} max={30} value={n} onChange={setN} /></div></div>
            <button onClick={() => { checkIn(event.id, guest.id, n); successFeedback(); toast.success(`${guest.name} · ${n}`); }} className="h-14 rounded-(--radius-control) bg-ivory px-7 text-xl font-semibold text-ink hover:bg-white"><Check size={22} weight="bold" className="me-2 inline" />{t('chk.checkIn')}</button>
          </div>
        )}
      </div>
    </li>
  );
}

export default function CheckIn() {
  const { t } = useTranslation();
  // Warm the scanner chunk while online so the service worker can serve it when the hall has no signal.
  useEffect(() => { void import('@/features/checkin/ScanDialog'); }, []);
  const events = useEvents((s) => s.events);
  const guests = useGuests((s) => s.guests);
  const arrivals = useCheckin((s) => s.arrivals);
  const sorted = useMemo(() => [...events].sort((a, b) => a.date.localeCompare(b.date)), [events]);
  const [eventId, setEventId] = useState(() => (sorted.find((e) => new Date(e.date).getTime() > Date.now()) ?? sorted[0])?.id);
  const [q, setQ] = useState('');
  const [scan, setScan] = useState(false);
  const [scanErr, setScanErr] = useState('');
  const event = events.find((e) => e.id === eventId) ?? sorted[0];
  if (!event) return null;

  const stats = eventStats(event, guests);
  const arrivedHeads = Object.entries(arrivals).filter(([k]) => k.startsWith(event.id + ':')).reduce((n, [, a]) => n + a.count, 0);
  const pct = Math.min(100, (arrivedHeads / Math.max(1, stats.confirmed)) * 100);
  const remaining = Math.max(0, stats.confirmed - arrivedHeads);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) {
      return Object.entries(arrivals).filter(([k]) => k.startsWith(event.id + ':')).sort((a, b) => b[1].at.localeCompare(a[1].at)).slice(0, 5)
        .map(([k]) => guests.find((g) => g.id === k.split(':')[1])).filter((g): g is Guest => !!g);
    }
    return guests.filter((g) => `${g.name} ${g.household ?? ''} ${g.phone ?? ''}`.toLowerCase().includes(s))
      .sort((a, b) => Number(!!b.invites.find((i) => i.eventId === event.id)) - Number(!!a.invites.find((i) => i.eventId === event.id))).slice(0, 8);
  }, [q, guests, arrivals, event.id]);

  const onCode = (raw: string) => {
    const g = findByToken(tokenFromScan(raw), guests);
    if (!g) return setScanErr(t('chk.badCode'));
    setScanErr(''); setScan(false); setQ(g.name); toast(g.name);
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl">{t('chk.title')}</h1>
      <div role="tablist" aria-label={t('chk.function')} className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {sorted.map((e) => (
          <button key={e.id} role="tab" aria-selected={e.id === event.id} onClick={() => setEventId(e.id)} className={cn(key, 'shrink-0', e.id === event.id ? 'border-ivory bg-ivory text-ink' : 'border-ivory/30 text-ivory/80 hover:border-ivory')}>{eventLabel(e, t)}</button>
        ))}
      </div>

      <section aria-label={t('chk.arrived')} className="rounded-(--radius-card) bg-ivory/10 p-5 ring-1 ring-ivory/15">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-sm uppercase tracking-widest text-ivory/70 rtl:tracking-normal">{t('chk.arrived')}</p>
            <p className="font-display text-7xl leading-none tabular-nums" aria-live="polite">{arrivedHeads}<span className="ms-3 text-2xl text-ivory/70">{t('chk.ofConfirmed', { n: stats.confirmed })}</span></p></div>
          {arrivedHeads > stats.confirmed && <p className="inline-flex items-center gap-1.5 text-sm text-gold-100"><WarningCircle size={18} weight="bold" />{t('chk.over')}</p>}
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-ivory/15" role="progressbar" aria-valuenow={arrivedHeads} aria-valuemax={stats.confirmed} aria-label={t('chk.arrived')}><div className="h-full rounded-full bg-sage-300 transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
        <p className="mt-2 text-base text-ivory/80">{t('chk.remaining', { count: remaining })}</p>
      </section>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass size={24} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ivory/60" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('chk.search')} aria-label={t('chk.search')} className="h-16 w-full rounded-(--radius-card) border border-ivory/30 bg-transparent ps-14 pe-4 text-xl text-ivory placeholder:text-ivory/50 focus:border-ivory focus:outline-none focus:ring-2 focus:ring-gold-500" />
        </div>
        <button onClick={() => { setScanErr(''); setScan(true); }} className="inline-flex h-16 items-center gap-2 rounded-(--radius-card) border border-ivory/30 px-5 text-lg hover:bg-ivory/10"><QrCode size={26} />{t('chk.scan')}</button>
      </div>

      <section>
        {!q.trim() && results.length > 0 && <p className="mb-2 text-sm uppercase tracking-widest text-ivory/60 rtl:tracking-normal">{t('chk.recent')}</p>}
        {q.trim() && results.length === 0 ? <p className="py-8 text-center text-xl text-ivory/70">{t('chk.none')}</p> : (
          <ul className="space-y-3">{results.map((g) => <GuestRow key={g.id + event.id} guest={g} event={event} />)}</ul>
        )}
      </section>

      {scan && <Suspense fallback={null}><ScanDialog open={scan} onOpenChange={setScan} onCode={onCode} error={scanErr} /></Suspense>}
    </div>
  );
}
