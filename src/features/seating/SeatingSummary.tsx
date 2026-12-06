import { useTranslation } from 'react-i18next';
import { CheckCircle, WarningCircle, WarningDiamond, Info } from '@phosphor-icons/react';
import { Button } from '@/components/ui';
import { CapacityMeter } from '@/components/shared/CapacityMeter';
import type { EventStats } from '@/lib/stats';
import type { SeatSummary } from '@/lib/seating';
import { cn } from '@/lib/utils';

interface Props {
  summary: SeatSummary;
  stats: EventStats;
  editable: boolean;
  onOpenTable: (id: string) => void;
  onAddTable: () => void;
  onRelease: (guestId: string) => void;
}

function Alert({ tone, Icon, children, action }: { tone: 'bad' | 'warn' | 'good'; Icon: typeof Info; children: React.ReactNode; action?: React.ReactNode }) {
  const cls = { bad: 'bg-terracotta-100 text-terracotta-600', warn: 'bg-gold-100 text-gold-700', good: 'bg-sage-100 text-sage-700' }[tone];
  return (
    <li className={cn('flex items-start justify-between gap-3 rounded-(--radius-control) px-3 py-2.5 text-sm font-medium', cls)}>
      <span className="flex items-start gap-2"><Icon size={18} weight="bold" className="mt-0.5 shrink-0" aria-hidden />{children}</span>
      {action}
    </li>
  );
}

/** Headcount against chairs against the venue, followed by every capacity problem in plain words. */
export function SeatingSummary({ summary: s, stats, editable, onOpenTable, onAddTable, onRelease }: Props) {
  const { t } = useTranslation();
  const seatedPct = s.planned ? Math.min(100, (s.seated / s.planned) * 100) : 0;
  const clean = s.planned > 0 && s.unseatedHeads === 0 && s.shortBy === 0 && s.overTables.length === 0 && s.declinedHolders.length === 0;

  return (
    <section aria-labelledby="sum-h">
      <h2 id="sum-h" className="sr-only">{t('seat.summary')}</h2>
      <div className="grid gap-6 border-y border-line py-5 md:grid-cols-3 md:divide-x md:divide-line rtl:md:divide-x-reverse">
        <div className="md:pe-6">
          <p className="text-sm text-ink-soft">{t('seat.peopleSeated')}</p>
          <p className="font-display text-5xl leading-none tabular-nums">{s.seated}<span className="text-2xl text-ink-soft"> / {s.planned}</span></p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-sage-100" role="progressbar" aria-valuemin={0} aria-valuemax={s.planned} aria-valuenow={s.seated} aria-label={t('seat.peopleSeated')}>
            <div className="h-full rounded-full bg-sage-600 transition-[width] duration-700 ease-calm" style={{ width: `${seatedPct}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-ink-soft">{t('seat.stillNeed', { count: s.unseatedHeads })}</p>
        </div>
        <div className="md:px-6">
          <p className="text-sm text-ink-soft">{t('seat.chairsTotal')}</p>
          <p className="font-display text-5xl leading-none tabular-nums">{s.seats}</p>
          <p className={cn('mt-3 inline-flex items-center gap-1 text-xs font-semibold', s.shortBy ? 'text-terracotta-600' : 'text-sage-700')}>
            {s.shortBy ? <WarningCircle size={14} weight="bold" /> : <CheckCircle size={14} weight="bold" />}
            {s.shortBy ? t('seat.shortBy', { count: s.shortBy }) : t('seat.enoughChairs', { planned: s.planned })}
          </p>
        </div>
        <div className="md:ps-6">
          <p className="mb-2 text-sm text-ink-soft">{t('ev.capacity')}</p>
          <CapacityMeter stats={stats} />
        </div>
      </div>

      <ul aria-live="polite" className="mt-4 space-y-2">
        {s.shortBy > 0 && (
          <Alert tone="bad" Icon={WarningCircle} action={editable ? <Button size="sm" variant="secondary" onClick={onAddTable}>{t('seat.addTable')}</Button> : undefined}>
            {t('seat.shortWarn', { seats: s.seats, planned: s.planned, count: s.shortBy })}
          </Alert>
        )}
        {s.overTables.map((l) => (
          <Alert key={l.table.id} tone="bad" Icon={WarningCircle} action={<Button size="sm" variant="secondary" onClick={() => onOpenTable(l.table.id)}>{t('common.view')}</Button>}>
            {t('seat.tableOver', { name: l.table.name, count: l.over })}
          </Alert>
        ))}
        {s.declinedHolders.map(({ guest, table }) => (
          <Alert key={guest.id} tone="warn" Icon={WarningDiamond} action={editable ? <Button size="sm" variant="secondary" onClick={() => onRelease(guest.id)}>{t('seat.release')}</Button> : undefined}>
            {t('seat.declinedWarn', { name: guest.name, table: table.name })}
          </Alert>
        ))}
        {s.unseatedHeads > 0 && s.shortBy === 0 && <Alert tone="warn" Icon={Info}>{t('seat.unseatedWarn', { count: s.unseatedHeads })}</Alert>}
        {clean && <Alert tone="good" Icon={CheckCircle}>{t('seat.allGood')}</Alert>}
      </ul>
    </section>
  );
}
