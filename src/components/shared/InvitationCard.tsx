import { useTranslation } from 'react-i18next';
import { Ornament } from './Ornament';
import { cn } from '@/lib/utils';
import { useWedding } from '@/stores/weddingStore';
import { useUi } from '@/stores/uiStore';
import { formatDate } from '@/lib/format';
import type { CardTheme } from '@/types';

const themes: Record<CardTheme, { bg: string; text: string; muted: string; orn: string }> = {
  sage: { bg: 'bg-sage-600', text: 'text-ivory', muted: 'text-ivory/80', orn: 'var(--color-ivory)' },
  blush: { bg: 'bg-blush-200', text: 'text-ink', muted: 'text-ink/75', orn: 'var(--color-gold-700)' },
  ink: { bg: 'bg-ink', text: 'text-ivory', muted: 'text-ivory/75', orn: 'var(--color-gold-500)' },
};

interface Props { guestName?: string; theme?: CardTheme; className?: string; compact?: boolean }

/** The invitation itself. Shared by the organizer preview and the guest page so they never drift apart. */
export function InvitationCard({ guestName, theme: override, className, compact }: Props) {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { bride, groom, message, deadline, theme: stored } = useWedding();
  const th = themes[override ?? stored];
  return (
    <article className={cn('relative overflow-hidden rounded-(--radius-card) p-3 shadow-lift', th.bg, th.text, className)}>
      <Ornament className="absolute inset-0 opacity-[0.09]" color={th.orn} />
      <div className={cn('relative rounded-[3px] border border-gold-500/70 text-center', compact ? 'px-5 py-8' : 'px-6 py-12 sm:px-10')}>
        <div className="pointer-events-none absolute inset-1 rounded-[2px] border border-gold-500/30" />
        {guestName && <p className={cn('relative text-sm', th.muted)}>{t('rsvp.dear', { name: guestName })}</p>}
        <p className={cn('relative mt-3 text-xs uppercase tracking-[0.25em] rtl:tracking-normal', th.muted)}>{t('brand')}</p>
        <h2 className={cn('relative mt-4 font-display leading-[1.05]', compact ? 'text-4xl' : 'text-5xl sm:text-6xl')}>{bride}</h2>
        <p className="relative my-1 font-display text-3xl italic text-gold-500">&amp;</p>
        <h2 className={cn('relative font-display leading-[1.05]', compact ? 'text-4xl' : 'text-5xl sm:text-6xl')}>{groom}</h2>
        <div className="relative mx-auto my-6 h-px w-24 bg-gold-500" />
        <p className={cn('relative mx-auto max-w-sm leading-relaxed', th.muted)}>{message[lang]}</p>
        {deadline && <p className="relative mt-6 text-sm font-medium">{t('rsvp.replyBy', { date: formatDate(deadline, lang, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>}
      </div>
    </article>
  );
}
