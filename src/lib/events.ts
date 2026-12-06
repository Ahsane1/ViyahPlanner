import type { TFunction } from 'i18next';
import type { WeddingEvent } from '@/types';

/** Default-named functions follow the UI language; custom names are shown as typed. */
export const eventLabel = (e: WeddingEvent, t: TFunction) => (e.title.trim().toLowerCase() === e.kind ? t(`events.${e.kind}`) : e.title);

export const whatsappLink = (phone?: string) => {
  const d = (phone ?? '').replace(/\D/g, '');
  if (d.length < 10) return undefined;
  return `https://wa.me/${d.startsWith('0') ? '92' + d.slice(1) : d}`;
};
