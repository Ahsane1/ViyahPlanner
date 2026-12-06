import { Check, Clock, X } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import type { EventKind, RsvpStatus } from '@/types';
import { cn } from '@/lib/utils';

const look: Record<RsvpStatus, { cls: string; Icon: typeof Check }> = {
  confirmed: { cls: 'border-sage-600/50 bg-sage-100 text-sage-700', Icon: Check },
  pending: { cls: 'border-gold-500/50 bg-gold-100 text-gold-700', Icon: Clock },
  declined: { cls: 'border-terracotta-600/40 bg-terracotta-100 text-terracotta-600', Icon: X },
};

/** Compact "function + status" chip for table rows. */
export function InviteChip({ kind, status, label }: { kind: EventKind; status: RsvpStatus; label?: string }) {
  const { t } = useTranslation();
  const { cls, Icon } = look[status];
  return (
    <span title={`${label ?? t(`events.${kind}`)}: ${t(`status.${status}`)}`} className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs', cls)}>
      <Icon size={11} weight="bold" aria-hidden />
      {label ?? t(`events.${kind}`)}
      <span className="sr-only">: {t(`status.${status}`)}</span>
    </span>
  );
}
