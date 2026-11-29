import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, EmptyState } from '@/components/ui';
import { ClockCounterClockwise } from '@phosphor-icons/react';
import { useActivity } from '@/stores/activityStore';
import { useSession } from '@/stores/sessionStore';
import { useUi } from '@/stores/uiStore';
import { ACTION_ICON, CATEGORY_OF, activityText, type Category } from '@/lib/activity';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Activity } from '@/types';

const PAGE = 20;
const CATS: Category[] = ['guests', 'invitations', 'seating', 'team'];
const dayKey = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date(iso));

/** Full history of who did what, filterable by person and by kind of change. */
export function ActivityLog() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const items = useActivity((s) => s.items);
  const people = useSession((s) => s.people);
  const [who, setWho] = useState('all'); // 'all' | 'guests' (people who replied) | a team member's name
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [limit, setLimit] = useState(PAGE);

  const filtered = useMemo(() => {
    const names = new Set(people.map((p) => p.name));
    return items.filter((a) => (cat === 'all' || CATEGORY_OF[a.action] === cat) && (who === 'all' || (who === 'guests' ? !names.has(a.actor) : a.actor === who)));
  }, [items, people, who, cat]);

  const shown = filtered.slice(0, limit);
  const groups = useMemo(() => {
    const out: { key: string; at: string; rows: Activity[] }[] = [];
    for (const a of shown) {
      const k = dayKey(a.at);
      const last = out[out.length - 1];
      if (last?.key === k) last.rows.push(a); else out.push({ key: k, at: a.at, rows: [a] });
    }
    return out;
  }, [shown]);

  const today = dayKey(new Date().toISOString());
  const yesterday = dayKey(new Date(Date.now() - 86400000).toISOString());
  const heading = (g: { key: string; at: string }) => (g.key === today ? t('team.today') : g.key === yesterday ? t('team.yesterday') : formatDate(g.at, lang, { weekday: 'long', day: 'numeric', month: 'long' }));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <label htmlFor="log-who" className="mb-1 block text-xs text-ink-soft">{t('team.filterWho')}</label>
          <select id="log-who" value={who} onChange={(e) => { setWho(e.target.value); setLimit(PAGE); }} className="h-10 rounded-(--radius-control) border border-ink/20 bg-paper px-3 text-sm">
            <option value="all">{t('common.all')}</option>
            {people.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            <option value="guests">{t('team.guestsReplying')}</option>
          </select>
        </div>
        <div role="group" aria-label={t('team.filterKind')} className="flex flex-wrap gap-1.5 self-end">
          {(['all', ...CATS] as const).map((c) => (
            <button key={c} aria-pressed={cat === c} onClick={() => { setCat(c); setLimit(PAGE); }} className={cn('rounded-full border px-3.5 py-1.5 text-sm transition-colors', cat === c ? 'border-ink bg-ink text-ivory' : 'border-line bg-paper text-ink-soft hover:border-sage-300')}>
              {c === 'all' ? t('common.all') : t(`team.cat.${c}`)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState className="mt-6" icon={ClockCounterClockwise} title={t('team.noActivity')} description={t('team.noActivityBody')} action={<Button variant="secondary" onClick={() => { setWho('all'); setCat('all'); }}>{t('common.clear')}</Button>} />
      ) : (
        <div className="mt-6 space-y-6">
          {groups.map((g) => (
            <section key={g.key} aria-label={heading(g)}>
              <h3 className="eyebrow !font-sans">{heading(g)}</h3>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {g.rows.map((a) => {
                  const Icon = ACTION_ICON[a.action];
                  return (
                    <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sage-100 text-sage-700"><Icon size={16} aria-hidden /></span>
                      <span className="min-w-0 flex-1">{activityText(a, t)}</span>
                      <time dateTime={a.at} className="shrink-0 text-xs tabular-nums text-ink-soft">{formatDate(a.at, lang, { hour: 'numeric', minute: '2-digit' })}</time>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-ink-soft">{t('team.showing', { shown: shown.length, total: filtered.length })}</p>
            {filtered.length > limit && <Button variant="secondary" size="sm" onClick={() => setLimit((n) => n + PAGE)}>{t('inv.showMore')}</Button>}
          </div>
        </div>
      )}
    </div>
  );
}
