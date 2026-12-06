import { useTranslation } from 'react-i18next';
import type { RsvpStatus } from '@/types';

const fill: Record<RsvpStatus, string> = { confirmed: 'bg-sage-600', pending: 'bg-gold-500', declined: 'bg-terracotta-600' };

export function RsvpBar({ confirmed, pending, declined, legend = true }: { confirmed: number; pending: number; declined: number; legend?: boolean }) {
  const { t } = useTranslation();
  const total = confirmed + pending + declined || 1;
  const parts: [RsvpStatus, number][] = [['confirmed', confirmed], ['pending', pending], ['declined', declined]];
  return (
    <div>
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-sage-100" role="img" aria-label={parts.map(([s, n]) => `${t(`status.${s}`)} ${n}`).join(', ')}>
        {parts.map(([s, n]) => n > 0 && <div key={s} className={fill[s]} style={{ width: `${(n / total) * 100}%` }} />)}
      </div>
      {legend && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
          {parts.map(([s, n]) => (
            <li key={s} className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${fill[s]}`} />{t(`status.${s}`)} <b className="font-semibold text-ink tabular-nums">{n}</b></li>
          ))}
        </ul>
      )}
    </div>
  );
}
