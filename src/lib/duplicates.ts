import type { Guest } from '@/types';

/** Lowercase, strip punctuation and honorifics, sort tokens so "Ali Raza" equals "Raza Ali". */
const normName = (s: string) =>
  s.toLowerCase()
    .replace(/\b(dr|mr|mrs|ch|haji|mian|begum)\b\.?/g, '')
    .replace(/[^a-z\u0600-\u06ff ]/g, '')
    .split(' ').filter(Boolean).sort().join(' ');

const digits = (s = '') => s.replace(/\D/g, '').slice(-10);

export function findDuplicates(candidate: Pick<Guest, 'name' | 'phone'>, all: Guest[], ignoreId?: string) {
  const phone = digits(candidate.phone);
  const name = normName(candidate.name);
  return all.filter(g => g.id !== ignoreId && ((phone && phone === digits(g.phone)) || name === normName(g.name)));
}

/** All duplicate pairs in the list; used by the Guests page banner in Phase 1. */
export const pairKey = (a: Guest, b: Guest) => [a.id, b.id].sort().join('|');

export function findAllDuplicatePairs(all: Guest[], dismissed: string[] = []): [Guest, Guest][] {
  const pairs: [Guest, Guest][] = [];
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++)
      if (findDuplicates(all[i], [all[j]]).length && !dismissed.includes(pairKey(all[i], all[j]))) pairs.push([all[i], all[j]]);
  return pairs;
}
