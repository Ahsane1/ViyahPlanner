import type { Icon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Ornament } from '@/components/shared/Ornament';

interface Props {
  icon: Icon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: IconC, title, description, action, className }: Props) {
  return (
    <div className={cn('relative isolate flex flex-col items-center overflow-hidden rounded-(--radius-card) border border-dashed border-sage-300 bg-paper/60 px-6 py-14 text-center', className)}>
      <Ornament className="absolute inset-0 -z-10 text-sage-500 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" color="currentColor" />
      <span className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-sage-100 text-sage-700 ring-1 ring-gold-500/50 ring-offset-4 ring-offset-paper">
        <IconC size={28} weight="light" />
      </span>
      <h3 className="font-display text-2xl">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-soft">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
