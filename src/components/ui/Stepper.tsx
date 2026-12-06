import { useState, useId } from 'react';
import { Minus, Plus } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

interface Props { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string; className?: string }

export function Stepper({ value, onChange, min = 0, max = 30, label, className }: Props) {
  const hintId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && (draft === '' || !/^\d+$/.test(draft) || Number(draft) < min || Number(draft) > max);
  const commit = () => {
    if (draft !== null && draft !== '' && /^\d+$/.test(draft)) onChange(Math.min(max, Math.max(min, Number(draft))));
    setDraft(null);
  };
  const step = (n: number) => { setDraft(null); onChange(Math.max(min, Math.min(max, n))); };
  const btn = 'grid h-10 w-10 place-items-center rounded-full border border-line text-ink hover:bg-sage-100 disabled:opacity-40';
  return (
    <div className={cn('inline-flex flex-col gap-1', className)}>
      <div role="group" aria-label={label} className="inline-flex items-center gap-2">
        <button type="button" className={btn} aria-label={`− ${label}`} disabled={value <= min} onClick={() => step(value - 1)}><Minus size={14} /></button>
        <input type="number" inputMode="numeric" min={min} max={max} step={1} aria-label={label} aria-invalid={invalid} aria-describedby={hintId} title={`${min}–${max}`} className={cn('h-10 w-20 rounded-lg border bg-paper text-center text-sm tabular-nums focus:ring-2 focus:ring-sage-300', invalid ? 'border-terracotta-600' : 'border-line')} value={draft ?? value}
          onFocus={(e) => e.currentTarget.select()} onChange={(e) => { const v = e.target.value; setDraft(v); if (/^\d+$/.test(v) && Number(v) >= min && Number(v) <= max) onChange(Number(v)); }} onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } if (e.key === 'Escape') { setDraft(null); } }} />
        <button type="button" className={btn} aria-label={`+ ${label}`} disabled={value >= max} onClick={() => step(value + 1)}><Plus size={14} /></button>
      </div>
      <span id={hintId} className={cn('text-xs', invalid ? 'text-terracotta-600 font-semibold' : 'text-ink-soft')} aria-live="polite">{min}–{max}</span>
    </div>
  );
}
