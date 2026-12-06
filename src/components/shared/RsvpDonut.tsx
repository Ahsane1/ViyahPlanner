import { useTranslation } from 'react-i18next';

interface Props { confirmed: number; pending: number; declined: number }

/** Hand-built SVG donut. Segments are separated by gaps so adjacent colours never rely on contrast alone. */
export function RsvpDonut({ confirmed, pending, declined }: Props) {
  const { t } = useTranslation();
  const total = confirmed + pending + declined || 1;
  const r = 54, c = 2 * Math.PI * r, gap = 3;
  const segs = [
    { n: confirmed, color: 'var(--color-sage-600)' },
    { n: pending, color: 'var(--color-gold-500)' },
    { n: declined, color: 'var(--color-terracotta-600)' },
  ];
  let offset = 0;
  return (
    <svg viewBox="0 0 140 140" className="h-44 w-44 -rotate-90 rtl:rotate-90 rtl:-scale-x-100" role="img"
      aria-label={`${t('status.confirmed')} ${t('dash.nPeople', { count: confirmed })}, ${t('status.pending')} ${t('dash.nPeople', { count: pending })}, ${t('status.declined')} ${t('dash.nPeople', { count: declined })}`}>
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-sage-100)" strokeWidth="14" />
      {segs.map((s, i) => {
        const len = (s.n / total) * c;
        const el = s.n > 0 && (
          <circle key={i} cx="70" cy="70" r={r} fill="none" stroke={s.color} strokeWidth="14"
            strokeDasharray={`${Math.max(0, len - gap)} ${c}`} strokeDashoffset={-offset} style={{ transition: 'stroke-dasharray 700ms var(--ease-calm)' }} />
        );
        offset += len;
        return el;
      })}
    </svg>
  );
}
