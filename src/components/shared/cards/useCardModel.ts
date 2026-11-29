import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useWedding } from '@/stores/weddingStore';
import { useUi } from '@/stores/uiStore';
import { clockTime, isIso, localeOf, parts } from '@/lib/dates';
import { formatDate } from '@/lib/format';
import { resolvePalette, type CardDesign, type Palette, type PaletteId } from '@/lib/cardStyles';
import type { CardTheme, Language } from '@/types';

const legacy: Record<CardTheme, PaletteId> = { sage: 'sage', blush: 'blush', ink: 'midnight' };

export interface CardModel {
  d: CardDesign;
  p: Palette;
  lang: Language;
  t: TFunction;
  guestName?: string;
  bride: string;
  groom: string;
  initials: string;
  message: string;
  venue: string;
  reply: string;
  date: { weekday: string; day: string; month: string; year: string; time: string } | null;
}

const first = (s: string) => Array.from(s.trim())[0]?.toUpperCase() ?? '';

/** Everything a card layout needs, resolved once: palette, formatted date, initials. Layouts stay free of store logic. */
export function useCardModel(guestName?: string, override?: Partial<CardDesign>, theme?: CardTheme): CardModel {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const w = useWedding();
  const d: CardDesign = { ...w.design, ...(theme ? { palette: legacy[theme] } : {}), ...(override ?? {}) };

  let date: CardModel['date'] = null;
  if (isIso(w.weddingDate)) {
    const { y, m, d: dd } = parts(w.weddingDate);
    const at = new Date(Date.UTC(y, m - 1, dd));
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(localeOf(lang), { timeZone: 'UTC', ...o }).format(at);
    date = { weekday: f({ weekday: 'long' }), day: f({ day: 'numeric' }), month: f({ month: 'long' }), year: f({ year: 'numeric' }), time: w.time ? clockTime(w.time, lang) : '' };
  }

  return {
    d, p: resolvePalette(d), lang, t, guestName,
    bride: w.bride, groom: w.groom,
    initials: `${first(w.bride)}/${first(w.groom)}`,
    message: w.message[lang],
    venue: w.venue,
    reply: d.showDeadline && w.deadline ? t('rsvp.replyBy', { date: formatDate(w.deadline, lang, { day: 'numeric', month: 'long', year: 'numeric' }) }) : '',
    date,
  };
}