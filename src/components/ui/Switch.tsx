import { Check } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';

interface Props { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; className?: string }

/** On/off switch. The knob carries a tick when on, so the state is not colour alone. */
export function Switch({ checked, onChange, label, disabled, className }: Props) {
  return (
    <button
      type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled}
      onClick={() => { haptic('select'); onChange(!checked); }}
      className={cn(
        'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'border-sage-600 bg-sage-600' : 'border-ink/30 bg-paper',
        className,
      )}
    >
      <span className={cn('grid h-5 w-5 place-items-center rounded-full shadow-soft transition-[inset-inline-start,background] duration-200 ease-calm absolute', checked ? 'bg-white text-sage-700 start-[1.65rem]' : 'bg-ink/50 text-transparent start-1')}>
        <Check size={12} weight="bold" />
      </span>
    </button>
  );
}
