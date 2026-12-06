import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash, ListChecks, Check } from '@phosphor-icons/react';
import { Button, Calendar, DatePicker, EmptyState, inputCls, toast } from '@/components/ui';
import { useChecklist, type Task } from '@/stores/checklistStore';
import { useSession } from '@/stores/sessionStore';
import { useUi } from '@/stores/uiStore';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

function TaskRow({ x, today, onToggle, onDelete }: { x: Task; today: string; onToggle: (id: string) => void; onDelete: (x: Task) => void }) {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const late = !x.done && x.due < today;
  return (
    <li className="flex items-start gap-3 py-3">
      <input type="checkbox" checked={x.done} onChange={() => onToggle(x.id)} aria-label={x.title} className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-sage-600)]" />
      <div className="min-w-0 flex-1">
        <p className={cn('font-medium', x.done && 'text-ink-soft line-through')}>{x.title}</p>
        <p className="text-xs text-ink-soft">{x.owner} · <span className={cn(late && 'font-semibold text-terracotta-600')}>{late && `${t('check.overdue')}: `}{formatDate(x.due, lang)}</span></p>
      </div>
      <Button size="icon" variant="ghost" aria-label={`${t('common.delete')} ${x.title}`} onClick={() => onDelete(x)}><Trash size={16} /></Button>
    </li>
  );
}

export default function Checklist() {
  const { t } = useTranslation();
  const { tasks, add, toggle, remove, restore } = useChecklist();
  const people = useSession((s) => s.people);
  const user = useSession((s) => s.user);
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState(user.name);
  const [due, setDue] = useState('');
  const [day, setDay] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const open = useMemo(() => tasks.filter((x) => !x.done).sort((a, b) => a.due.localeCompare(b.due)), [tasks]);
  const done = tasks.filter((x) => x.done);
  const marks = useMemo(() => open.reduce<Record<string, number>>((m, x) => { m[x.due] = (m[x.due] ?? 0) + 1; return m; }, {}), [open]);
  const shown = day ? open.filter((x) => x.due === day) : open;
  const pct = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;

  const submit = (e: React.FormEvent) => { e.preventDefault(); if (title.trim().length < 2 || !due) return; add(title.trim(), owner, due); setTitle(''); setDue(''); };
  const del = (x: Task) => { remove(x.id); toast(t('budget.removed', { name: x.title }), { action: { label: t('common.undo'), onClick: () => restore(x) } }); };

  return (
    <div>
      <p className="eyebrow">{t('nav.checklist')}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{t('check.title')}</h1>
      <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('check.sub')}</p>
      <div className="gold-rule my-6" />

      <div className="mb-8 max-w-xl">
        <div className="flex items-baseline justify-between text-sm"><span>{t('check.progress', { done: done.length, total: tasks.length })}</span><span className="font-medium">{pct}%</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sage-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-sage-600 transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
      </div>

      <form data-tour="check-form" onSubmit={submit} className="mb-8 grid gap-2 sm:grid-cols-[2fr_1.2fr_1fr_auto]">
        <div><label className="sr-only" htmlFor="t-title">{t('check.task')}</label><input id="t-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('check.task')} className={inputCls} /></div>
        <div><label className="sr-only" htmlFor="t-owner">{t('check.owner')}</label><select id="t-owner" value={owner} onChange={(e) => setOwner(e.target.value)} className={inputCls}>{people.map((p) => <option key={p.name}>{p.name}</option>)}</select></div>
        <div><label className="sr-only" htmlFor="t-due">{t('check.due')}</label><DatePicker id="t-due" value={due} onChange={setDue} label={t('check.due')} /></div>
        <Button type="submit" className="h-11"><Plus size={16} weight="bold" />{t('common.add')}</Button>
      </form>

      {tasks.length === 0 ? <EmptyState icon={ListChecks} title={t('check.emptyTitle')} description={t('check.emptyBody')} /> : (
        <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-8">
            <section><h2 className="text-2xl">{t('check.todo')}</h2>
              {shown.length ? <ul className="mt-2 divide-y divide-line border-y border-line">{shown.map((x) => <TaskRow key={x.id} x={x} today={today} onToggle={toggle} onDelete={del} />)}</ul> : <p className="mt-2 flex items-center gap-2 text-sage-700"><Check size={18} weight="bold" />{day ? t('cal.noEventsDay') : t('check.allDone')}</p>}
            </section>
            {done.length > 0 && <section><h2 className="text-2xl">{t('check.completed')}</h2><ul className="mt-2 divide-y divide-line border-y border-line">{done.map((x) => <TaskRow key={x.id} x={x} today={today} onToggle={toggle} onDelete={del} />)}</ul></section>}
          </div>
          <aside aria-label={t('cal.viewCalendar')} className="h-fit rounded-(--radius-card) border border-line bg-paper p-4 lg:sticky lg:top-6">
            <Calendar value={day ?? undefined} marks={marks} onSelect={(iso) => setDay(iso === day ? null : iso)} />
            {day && <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setDay(null)}>{t('cal.showAll')}</Button>}
          </aside>
        </div>
      )}
    </div>
  );
}
