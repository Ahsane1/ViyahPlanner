import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

/** Placeholder wordmark with a small paisley-inspired mark. Swap for the real logo from Figma. */
export function Logo({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden>
        <path d="M16 3c6 4 9 9 9 14a9 9 0 1 1-18 0c0-5 3-10 9-14Z" stroke="var(--color-gold-500)" strokeWidth="1.4" />
        <path d="M16 11c3 2 4.5 4.5 4.5 7a4.5 4.5 0 1 1-9 0c0-2.5 1.5-5 4.5-7Z" fill="var(--color-sage-600)" />
      </svg>
      <span className="font-display text-2xl leading-none tracking-tight">{t('brand')}</span>
    </span>
  );
}
