import { useWedding } from '@/stores/weddingStore';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useCardModel } from './cards/useCardModel';
import { cardLayouts } from './cards/layouts';
import type { CardDesign } from '@/lib/cardStyles';
import type { CardTheme } from '@/types';

interface Props {
  guestName?: string;
  /** Legacy three-colour prop. Maps to a palette. Prefer `design`. */
  theme?: CardTheme;
  /** Override parts of the saved design, e.g. to render a style thumbnail. */
  design?: Partial<CardDesign>;
  className?: string;
  compact?: boolean;
}

/** The invitation itself. Shared by the organizer preview, the print page and the guest page so they never drift apart. */
export function InvitationCard({ guestName, theme, design, className }: Props) {
  const m = useCardModel(guestName, design, theme);
  const custom = useWedding((s) => s.customCard);
  const { t } = useTranslation();
  if (custom && !design && !theme) return <article className={cn('w-full overflow-hidden rounded-sm bg-paper shadow-soft', className)}><img src={custom} alt={t('upgrade.uploadAlt')} className="mx-auto block h-auto w-full object-contain" /></article>;
  const Layout = cardLayouts[m.d.style];
  return (
    <article className={cn('w-full [container-type:inline-size]', className)}>
      <Layout m={m} />
    </article>
  );
}
