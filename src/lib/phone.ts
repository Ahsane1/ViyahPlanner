/** Countries offered for guest WhatsApp numbers. `len` is the national number length (without the leading trunk 0). */
export interface Country { iso: string; dial: string; len: number; example: string }

export const COUNTRIES: Country[] = [
  { iso: 'PK', dial: '92', len: 10, example: '3001234567' },
  { iso: 'AE', dial: '971', len: 9, example: '501234567' },
  { iso: 'SA', dial: '966', len: 9, example: '512345678' },
  { iso: 'GB', dial: '44', len: 10, example: '7400123456' },
  { iso: 'US', dial: '1', len: 10, example: '2025550123' },
  { iso: 'CA', dial: '1', len: 10, example: '4165550123' },
  { iso: 'AU', dial: '61', len: 9, example: '412345678' },
  { iso: 'QA', dial: '974', len: 8, example: '33123456' },
  { iso: 'KW', dial: '965', len: 8, example: '50012345' },
  { iso: 'OM', dial: '968', len: 8, example: '92123456' },
  { iso: 'BH', dial: '973', len: 8, example: '36001234' },
  { iso: 'TR', dial: '90', len: 10, example: '5321234567' },
  { iso: 'IN', dial: '91', len: 10, example: '9123456789' },
  { iso: 'BD', dial: '880', len: 10, example: '1712345678' },
];

export const DEFAULT_COUNTRY = 'PK';
export const countryOf = (iso: string) => COUNTRIES.find((c) => c.iso === iso) ?? COUNTRIES[0];

/** Keep digits only, and drop a leading trunk "0" (0300... becomes 300...). */
export const cleanNational = (raw: string) => raw.replace(/\D/g, '').replace(/^0+/, '');

/** Stored form: "+92 3001234567". WhatsApp links only need the digits. */
export const formatStored = (iso: string, national: string) => `+${countryOf(iso).dial} ${national}`;

/** Read a stored phone back into country + national digits. Understands legacy values like "0300-1234567". */
export function parseStored(stored?: string): { country: string; national: string } {
  const none = { country: DEFAULT_COUNTRY, national: '' };
  if (!stored) return none;
  const d = stored.replace(/\D/g, '');
  if (!d) return none;
  if (stored.trim().startsWith('+') || stored.trim().startsWith('00') || (d.length > 10 && !d.startsWith('0'))) {
    const body = d.replace(/^00/, '');
    const hit = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((c) => body.startsWith(c.dial) && body.length - c.dial.length === c.len);
    if (hit) return { country: hit.iso, national: body.slice(hit.dial.length) };
  }
  return { country: DEFAULT_COUNTRY, national: cleanNational(d.startsWith('92') && d.length === 12 ? d.slice(2) : d) };
}

/** Localised country name from the browser's own data, so no per-country translation keys are needed. */
export function countryName(iso: string, lang: string) {
  try { return new Intl.DisplayNames([lang], { type: 'region' }).of(iso) ?? iso; } catch { return iso; }
}
