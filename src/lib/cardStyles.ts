import type { CSSProperties } from 'react';

export type CardStyleId = 'classic' | 'paper' | 'pearl' | 'arch' | 'minimal';
export type PaletteId = 'sage' | 'blush' | 'midnight' | 'mist' | 'rose' | 'ivory' | 'custom';
export type FontId = 'serif' | 'italic' | 'script' | 'modern';
export type HeaderId = 'none' | 'bismillah' | 'naba' | 'rum';

export const STYLE_IDS: CardStyleId[] = ['classic', 'paper', 'pearl', 'arch', 'minimal'];
export const PALETTE_IDS: PaletteId[] = ['sage', 'blush', 'midnight', 'mist', 'rose', 'ivory', 'custom'];
export const FONT_IDS: FontId[] = ['serif', 'italic', 'script', 'modern'];
export const HEADER_IDS: HeaderId[] = ['none', 'bismillah', 'naba', 'rum'];

/** bg: card backdrop. paper: the inner sheet. text: on paper. onBg: on the backdrop. accent: rules, frames, seal. */
export interface Palette { bg: string; paper: string; text: string; onBg: string; accent: string }

export interface CardDesign {
  style: CardStyleId;
  palette: PaletteId;
  font: FontId;
  header: HeaderId;
  /** Used when palette is 'custom'. Hex values picked by the organizer. */
  custom: { bg: string; paper: string; text: string; accent: string };
  ornament: boolean;
  monogram: boolean;
  showDetails: boolean;
  showDeadline: boolean;
}

const v = (n: string) => `var(--color-${n})`;

export const presetPalettes: Record<Exclude<PaletteId, 'custom'>, Palette> = {
  sage: { bg: v('sage-600'), paper: v('ivory'), text: v('ink'), onBg: v('ivory'), accent: v('gold-500') },
  blush: { bg: v('blush-200'), paper: v('ivory'), text: v('ink'), onBg: v('ink'), accent: v('gold-700') },
  midnight: { bg: v('ink'), paper: v('ivory'), text: v('ink'), onBg: v('ivory'), accent: v('gold-500') },
  mist: { bg: v('mist-300'), paper: v('pearl-100'), text: v('ink'), onBg: v('ink'), accent: v('champagne-600') },
  rose: { bg: v('rose-100'), paper: v('paper'), text: v('ink'), onBg: v('ink'), accent: v('rose-400') },
  ivory: { bg: v('gold-100'), paper: v('paper'), text: v('ink'), onBg: v('ink'), accent: v('gold-500') },
};

/** Seed values for the custom palette: the Sage preset expressed as hex so the pickers have something to show. */
export const customSeed = { bg: '#5E7259', paper: '#F7F6F0', text: '#343C35', accent: '#B08D57' };

/** Black or white text for a hex background, by relative luminance. Returns design-token colours, not raw hex. */
function readableOn(hex: string) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return v('ink');
  const n = parseInt(m[1], 16);
  const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? v('ink') : v('ivory');
}

export function resolvePalette(d: Pick<CardDesign, 'palette' | 'custom'>): Palette {
  if (d.palette !== 'custom') return presetPalettes[d.palette];
  const c = d.custom;
  return { bg: c.bg, paper: c.paper, text: c.text, onBg: readableOn(c.bg), accent: c.accent };
}

/** Typography for the names. Body text stays in the readable sans/serif so Urdu and long messages keep working. */
export const nameFonts: Record<FontId, CSSProperties> = {
  serif: { fontFamily: 'var(--font-display)' },
  italic: { fontFamily: 'var(--font-display)', fontStyle: 'italic' },
  script: { fontFamily: 'var(--font-script)' },
  modern: { fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 500 },
};

export const headerArabic: Record<Exclude<HeaderId, 'none'>, string> = {
  bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
  naba: 'وَخَلَقْنَاكُمْ أَزْوَاجًا',
  rum: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا',
};

export const defaultDesign: CardDesign = {
  style: 'classic',
  palette: 'sage',
  font: 'serif',
  header: 'none',
  custom: customSeed,
  ornament: true,
  monogram: true,
  showDetails: true,
  showDeadline: true,
};