import { cn } from '@/lib/utils';
import { Check } from '@phosphor-icons/react';
import { haptic } from '@/lib/haptics';

export const inputCls =
  'h-11 w-full rounded-(--radius-control) border border-ink/20 bg-paper px-3 text-sm placeholder:text-ink-soft/60 focus:border-sage-600 focus:outline-none focus:ring-2 focus:ring-sage-300/60';

export function Field({ label, error, children, htmlFor }: { label: string; error?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error && <p role="alert" className="mt-1 text-xs font-medium text-terracotta-600">{error}</p>}
    </div>
  );
}

/** Toggle chip used for tags, sides and function selection. Shows a tick when on, so state is not colour-only. */
export function ChoiceChip({ checked, onChange, children, type = 'checkbox', name }: { checked: boolean; onChange: () => void; children: React.ReactNode; type?: 'checkbox' | 'radio'; name?: string }) {
  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-within:ring-2 focus-within:ring-gold-700', checked ? 'border-sage-600 bg-sage-100 text-sage-700' : 'border-line bg-paper text-ink-soft hover:border-sage-300')}>
      <input type={type} name={name} checked={checked} onChange={() => { haptic('select'); onChange(); }} className="sr-only" />
      {checked && <Check size={13} weight="bold" />}
      {children}
    </label>
  );
}
