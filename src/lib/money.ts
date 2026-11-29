import type { Language } from '@/types';

/** Rupees, no decimals. Latin digits in Urdu too, so amounts match what the caterer's quote says. */
export const rupees = (n: number, l: Language = 'en') =>
  new Intl.NumberFormat(l === 'ur' ? 'ur-PK-u-nu-latn' : 'en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(n);
