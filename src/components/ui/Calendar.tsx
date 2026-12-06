import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useUi } from '@/stores/uiStore';
import { haptic } from '@/lib/haptics';
import { addDays, addMonths, daysInMonth, isIso, localeOf, longDate, monthGrid, monthLabel, parts, toIso, todayIso, weekdayLabels } from '@/lib/dates';

const selectCls = 'h-10 rounded-(--radius-control) border border-ink/20 bg-paper px-2 text-sm font-medium focus:border-sage-600 focus:outline-none focus:ring-2 focus:ring-sage-300/60';

interface Props {
  /** Selected day, 'yyyy-mm-dd'. */
  value?: string;
  onSelect?: (iso: string) => void;
  min?: string;
  max?: string;
  /** Days that have something on them, mapped to how many. Shown as a dot plus the count for screen readers. */
  marks?: Record<string, number>;
  className?: string;
}

/**
 * Month calendar. Arrow keys move by day or week, PageUp/PageDown by month, Enter or Space picks.
 * Selection and today are shown with an outline or a tick-free fill plus aria state, never colour alone.
 */
export function Calendar({ value, onSelect, min, max, marks, className }: Props) {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const today = todayIso();
  const [focus, setFocus] = useState(isIso(value) ? value : today);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const moved = useRef(false);

  useEffect(() => { if (isIso(value)) setFocus(value); }, [value]);
  useEffect(() => { if (moved.current) { refs.current[focus]?.focus(); moved.current = false; } }, [focus]);

  const grid = useMemo(() => monthGrid(focus), [focus]);
  const days = useMemo(() => weekdayLabels(lang), [lang]);
  const off = (iso: string) => (!!min && iso < min) || (!!max && iso > max);

  const go = (next: string, keyboard = false) => { moved.current = keyboard; setFocus(next); };
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

  const onKey = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in step) { e.preventDefault(); go(addDays(focus, step[e.key]), true); }
    else if (e.key === 'PageUp') { e.preventDefault(); go(addMonths(focus, -1), true); }
    else if (e.key === 'PageDown') { e.preventDefault(); go(addMonths(focus, 1), true); }
  };

  // Month and year can be jumped to directly, so a date years away is two taps instead of dozens of arrows.
  const { y: fy, m: fm, d: fd } = parts(focus);
  const monthNames = useMemo(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(localeOf(lang), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, i, 1)))), [lang]);
  const thisYear = parts(today).y;
  const firstYear = Math.min(min && isIso(min) ? parts(min).y : thisYear - 5, fy);
  const lastYear = Math.max(max && isIso(max) ? parts(max).y : thisYear + 15, fy);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  const jump = (y: number, m: number) => { haptic('tap'); go(toIso(y, m, Math.min(fd, daysInMonth(y, m)))); };
  const monthBlocked = (m: number) => { const last = toIso(fy, m, daysInMonth(fy, m)), first = toIso(fy, m, 1); return (!!min && last < min) || (!!max && first > max); };

  const nav = (n: number) => { haptic('tap'); go(addMonths(focus, n)); };
  const pick = (iso: string) => { if (off(iso)) return; haptic('select'); onSelect?.(iso); };

  return (
    <div className={cn('w-full select-none', className)}>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => nav(-1)} aria-label={t('cal.prev')} className="grid h-10 w-10 place-items-center rounded-(--radius-control) hover:bg-sage-100"><CaretLeft size={18} className="rtl:rotate-180" /></button>
        <div className="flex items-center gap-1.5">
          <span className="sr-only" aria-live="polite">{monthLabel(focus, lang)}</span>
          <select aria-label={t('cal.month')} value={fm} onChange={(e) => jump(fy, Number(e.target.value))} className={selectCls}>
            {monthNames.map((n, i) => <option key={n} value={i + 1} disabled={monthBlocked(i + 1)}>{n}</option>)}
          </select>
          <select aria-label={t('cal.year')} value={fy} onChange={(e) => jump(Number(e.target.value), fm)} className={selectCls} dir="ltr">
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <button type="button" onClick={() => nav(1)} aria-label={t('cal.next')} className="grid h-10 w-10 place-items-center rounded-(--radius-control) hover:bg-sage-100"><CaretRight size={18} className="rtl:rotate-180" /></button>
      </div>
      <div role="grid" aria-label={monthLabel(focus, lang)} onKeyDown={onKey}>
        <div role="row" className="grid grid-cols-7 text-center text-xs font-semibold text-ink-soft">
          {days.map((d, i) => <span key={i} role="columnheader" className="py-1">{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {grid.map(({ iso, day, inMonth }) => {
            if (!inMonth) return <span key={iso} role="gridcell" aria-hidden />;
            const selected = iso === value;
            const count = marks?.[iso] ?? 0;
            const label = `${longDate(iso, lang)}${count ? `, ${t('cal.events', { count })}` : ''}`;
            return (
              <div key={iso} role="gridcell" aria-selected={selected} className="grid place-items-center">
                <button
                  type="button" ref={(el) => { refs.current[iso] = el; }} tabIndex={iso === focus ? 0 : -1}
                  disabled={off(iso)} aria-label={label} aria-current={iso === today ? 'date' : undefined} aria-pressed={selected}
                  onClick={() => pick(iso)} onFocus={() => iso !== focus && setFocus(iso)}
                  className={cn(
                    'relative grid h-10 w-10 place-items-center rounded-full text-sm tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold-700 disabled:cursor-not-allowed disabled:opacity-30',
                    selected ? 'bg-sage-600 font-semibold text-white' : 'hover:bg-sage-100',
                    !selected && iso === today && 'ring-1 ring-gold-700 font-semibold',
                  )}
                >
                  {day}
                  {count > 0 && <span aria-hidden className={cn('absolute bottom-1 h-1 w-1 rounded-full', selected ? 'bg-white' : 'bg-gold-700')} />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-3 flex justify-center">
        <button type="button" onClick={() => { haptic('tap'); go(today); if (!off(today)) onSelect?.(today); }} className="rounded-(--radius-control) px-3 py-1.5 text-sm font-medium text-sage-700 hover:bg-sage-100">{t('cal.today')}</button>
      </div>
    </div>
  );
}