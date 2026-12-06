import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cardLimits, limitCardText, type CardLimit } from '@/lib/cardLimits';
import { inputCls } from '@/components/ui';
import { cn } from '@/lib/utils';

export function CardTextField({ label, value, onChange, kind, disabled, multiline, rtl }: { label: string; value: string; onChange: (v: string) => void; kind: CardLimit; disabled?: boolean; multiline?: boolean; rtl?: boolean }) {
  const { t } = useTranslation();
  const id = useId();
  const [limited, setLimited] = useState(false);
  const limit = cardLimits[kind];
  const chars = Array.from(value).length;
  const change = (next: string) => { const safe = limitCardText(next, kind); setLimited(safe !== next); onChange(safe); };
  const props = { id, value, disabled, dir: rtl ? 'rtl' : undefined, 'aria-describedby': `${id}-count`, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(e.target.value) };
  return <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
    {multiline ? <textarea {...props} rows={3} className={cn(inputCls, 'h-auto py-2')} /> : <input {...props} className={inputCls} />}
    <div id={`${id}-count`} className={cn('mt-1.5 flex flex-wrap justify-between gap-2 text-xs', chars >= limit.chars ? 'text-gold-700 font-semibold' : 'text-ink-soft')}>
      <span>{chars}/{limit.chars}</span><span>{t('upgrade.fit')}</span>
    </div>
    <div className="mt-1 h-1 overflow-hidden rounded-full bg-sage-100" aria-hidden><div className="h-full rounded-full bg-sage-600 transition-[width]" style={{ width: `${Math.min(100, (chars / limit.chars) * 100)}%` }} /></div>
    {limited && <p role="status" className="mt-1 text-xs font-semibold text-terracotta-600">{t('upgrade.limit')}</p>}
  </div>;
}
