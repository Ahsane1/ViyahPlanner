/** Card text is limited by characters only. A ceiling also stops one giant word overflowing the card. */
export const cardLimits = { name: { chars: 48 }, message: { chars: 260 }, venue: { chars: 90 } } as const;
export type CardLimit = keyof typeof cardLimits;
export function limitCardText(value: string, kind: CardLimit) {
  return Array.from(value).slice(0, cardLimits[kind].chars).join('');
}
