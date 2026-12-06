import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CATEGORY_OF, type Category } from '@/lib/activity';
import { formatDate } from '@/lib/format';
import type { Activity, Language } from '@/types';

const CATS: { key: Category; color: string }[] = [
  { key: 'guests', color: 'var(--color-sage-600)' },
  { key: 'invitations', color: 'var(--color-gold-500)' },
  { key: 'seating', color: 'var(--color-mist-500)' },
  { key: 'team', color: 'var(--color-rose-400)' },
];
const DAYS = 7;
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Stacked bars of the last seven days, split by area. Backed by a hidden table so screen readers get exact numbers. */
export function ActivityChart({ items, lang }: { items: Activity[]; lang: Language }) {
  const { t } = useTranslation();
  const { days, max, totals, total } = useMemo(() => {
    const now = new Date();
    const days = Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (DAYS - 1 - i));
      return { date: d, key: dayKey(d), counts: { guests: 0, invitations: 0, seating: 0, team: 0 } as Record<Category, number> };
    });
    const byKey = new Map(days.map((d) => [d.key, d]));
    const totals: Record<Category, number> = { guests: 0, invitations: 0, seating: 0, team: 0 };
    for (const a of items) {
      const day = byKey.get(dayKey(new Date(a.at)));
      if (!day) continue;
      const c = CATEGORY_OF[a.action];
      day.counts[c]++; totals[c]++;
    }
    const sums = days.map((d) => CATS.reduce((n, c) => n + d.counts[c.key], 0));
    return { days, max: Math.max(4, ...sums), totals, total: sums.reduce((a, b) => a + b, 0) };
  }, [items]);

  const W = 340, H = 168, base = 140, top = 14, bw = 28, step = W / DAYS;
  const scale = (base - top) / max;

  return (
    <figure className="rounded-(--radius-card) border border-line bg-paper p-4 shadow-soft">
      <figcaption>
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-display text-2xl">{t('dash.chartTitle')}</span>
          <span className="text-sm font-medium tabular-nums text-ink-soft">{t('dash.chartTotal', { count: total })}</span>
        </span>
        <span className="mt-1 block text-xs text-ink-soft">{t('dash.chartSub')}</span>
      </figcaption>
      {total === 0 ? <p className="py-10 text-center text-sm text-ink-soft">{t('dash.chartEmpty')}</p> : (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('dash.chartTitle')} className="mt-3 w-full">
          {[0, 0.5, 1].map((f) => <line key={f} x1="0" x2={W} y1={base - f * (base - top)} y2={base - f * (base - top)} stroke="var(--color-line)" strokeDasharray={f ? '3 4' : undefined} />)}
          <text x="0" y={top - 3} fontSize="9" fill="var(--color-ink-soft)">{max}</text>
          {days.map((d, i) => {
            let y = base;
            const x = i * step + (step - bw) / 2;
            const sum = CATS.reduce((n, c) => n + d.counts[c.key], 0);
            return (
              <g key={d.key}>
                <title>{`${formatDate(d.date.toISOString(), lang, { weekday: 'long', day: 'numeric', month: 'short' })}: ${sum}`}</title>
                {CATS.map((c, ci) => {
                  const h = d.counts[c.key] * scale;
                  if (!h) return null;
                  y -= h;
                  return <rect key={c.key} className="chart-bar" style={{ animationDelay: `${i * 60 + ci * 30}ms` }} x={x} y={y} width={bw} height={Math.max(h - 1.5, 1)} rx="3" fill={c.color} />;
                })}
                {sum > 0 && <text x={x + bw / 2} y={y - 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--color-ink)">{sum}</text>}
                <text x={x + bw / 2} y={base + 16} textAnchor="middle" fontSize="10" fill="var(--color-ink-soft)">{formatDate(d.date.toISOString(), lang, { weekday: 'short' })}</text>
              </g>
            );
          })}
        </svg>
      )}
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {CATS.map((c) => (
          <li key={c.key} className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: c.color }} />{t(`dash.cat.${c.key}`)} <b className="tabular-nums">{totals[c.key]}</b></li>
        ))}
      </ul>
      <table className="sr-only">
        <caption>{t('dash.chartTitle')}</caption>
        <thead><tr><th>{t('dash.chartDay')}</th>{CATS.map((c) => <th key={c.key}>{t(`dash.cat.${c.key}`)}</th>)}</tr></thead>
        <tbody>{days.map((d) => <tr key={d.key}><th>{formatDate(d.date.toISOString(), lang, { weekday: 'long', day: 'numeric', month: 'short' })}</th>{CATS.map((c) => <td key={c.key}>{d.counts[c.key]}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  );
}
