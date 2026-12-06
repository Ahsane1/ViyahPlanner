import { useTranslation } from 'react-i18next';
import { WarningCircle, CheckCircle } from '@phosphor-icons/react';
import type { EventStats } from '@/lib/stats';
import { cn } from '@/lib/utils';

const tone = { ok: 'bg-sage-600', near: 'bg-gold-500', over: 'bg-terracotta-600' } as const;
const text = { ok: 'text-sage-700', near: 'text-gold-700', over: 'text-terracotta-600' } as const;

/** Planned headcount (confirmed + pending) against venue capacity. State is shown with icon and words, not colour alone. */
export function CapacityMeter({ stats, className, compact, label: summary }: { stats: EventStats; className?: string; compact?: boolean; label?: string }) {
  const { t } = useTranslation();
  const pct = Math.min(100, (stats.planned / stats.capacity) * 100);
  const label = stats.state === 'over' ? t('cap.over', { count: stats.overBy }) : stats.state === 'near' ? t('cap.near') : t('cap.ok');
  return (
    <div className={className}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={stats.capacity}
        aria-valuenow={stats.planned}
        aria-label={t('cap.planned', { planned: stats.planned, cap: stats.capacity })}
        className="h-2 overflow-hidden rounded-full bg-sage-100"
      >
        <div className={cn('h-full rounded-full transition-[width] duration-700 ease-calm', tone[stats.state])} style={{ width: `${pct}%` }} />
      </div>
      <div className={cn('mt-1.5 flex items-center justify-between gap-2 text-xs', compact && 'mt-1')}>
        <span className="tabular-nums text-ink-soft">{summary ?? t('cap.planned', { planned: stats.planned, cap: stats.capacity })}</span>
        <span className={cn('inline-flex items-center gap-1 font-semibold', text[stats.state])}>
          {stats.state === 'ok' ? <CheckCircle size={14} weight="bold" /> : <WarningCircle size={14} weight="bold" />}
          {label}
        </span>
      </div>
    </div>
  );
}
