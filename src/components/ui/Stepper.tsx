import { Minus, Plus } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

interface Props { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string; className?: string }

export function Stepper({ value, onChange, min = 0, max = 30, label, className }: Props) {
  const btn = 'grid h-8 w-8 place-items-center rounded-full border border-line text-ink hover:bg-sage-100 disabled:opacity-40';
  return (
    <div role="group" aria-label={label} className={cn('inline-flex items-center gap-2', className)}>
      <button type="button" className={btn} aria-label={`- ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={14} /></button>
      <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={btn} aria-label={`+ ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={14} /></button>
    </div>
  );
}
