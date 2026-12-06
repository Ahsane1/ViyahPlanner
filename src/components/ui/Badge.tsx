import { Check, Clock, X } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import type { RsvpStatus } from '@/types';
import { cn } from '@/lib/utils';

const styles: Record<RsvpStatus, { cls: string; Icon: typeof Check }> = {
  confirmed: { cls: 'bg-sage-600 text-white', Icon: Check },
  pending: { cls: 'bg-gold-100 text-gold-700 ring-1 ring-gold-500/40', Icon: Clock },
  declined: { cls: 'bg-terracotta-600 text-white', Icon: X },
};

/** Colour is never the only signal: every status has an icon and a text label. */
export function RsvpBadge({ status, className }: { status: RsvpStatus; className?: string }) {
  const { t } = useTranslation();
  const { cls, Icon } = styles[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', cls, className)}>
      <Icon size={13} weight="bold" aria-hidden />
      {t(`status.${status}`)}
    </span>
  );
}

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs text-ink-soft', className)}>
      {children}
    </span>
  );
}
