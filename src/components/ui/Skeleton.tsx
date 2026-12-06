import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'rounded-(--radius-control) bg-[linear-gradient(110deg,var(--color-sage-100)_30%,var(--color-ivory)_50%,var(--color-sage-100)_70%)] bg-[length:200%_100%] animate-shimmer',
        className,
      )}
    />
  );
}
