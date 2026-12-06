import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as Tabs from '@radix-ui/react-tabs';
import { DownloadSimple, Plus, Trash, Wallet, HandHeart, Check } from '@phosphor-icons/react';
import Papa from 'papaparse';
import { Button, EmptyState, inputCls, toast } from '@/components/ui';
import { useBudget } from '@/stores/budgetStore';
import { useEvents } from '@/stores/eventStore';
import { useGuests } from '@/stores/guestStore';
import { useUi } from '@/stores/uiStore';
import { eventStats } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import { rupees } from '@/lib/money';
import { download } from '@/lib/csv';
import { cn } from '@/lib/utils';

const tab = 'border-b-2 border-transparent pb-3 text-sm text-ink-soft hover:text-ink data-[state=active]:border-gold-500 data-[state=active]:font-medium data-[state=active]:text-ink';

function CostsTab() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { pricePerHead, fixed, setPrice, addFixed, removeFixed, restoreFixed } = useBudget();
  const events = useEvents((s) => s.events);
  const guests = useGuests((s) => s.guests);
  const sorted = useMemo(() => [...events].sort((a, b) => a.date.localeCompare(b.date)), [events]);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');

  const rows = sorted.map((e) => {
    const s = eventStats(e, guests);
    const p = pricePerHead[e.id] ?? 0;
    return { e, s, p, now: s.confirmed * p, max: s.planned * p };
  });
  const foodNow = rows.reduce((n, r) => n + r.now, 0);
  const foodMax = rows.reduce((n, r) => n + r.max, 0);
  const fixedTotal = fixed.reduce((n, c) => n + c.amount, 0);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const n = Number(amount);
    if (label.trim().length < 2 || !(n > 0)) return;
    addFixed(label.trim(), n); setLabel(''); setAmount('');
  };

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-2xl">{t('budget.perHead')}</h2>
        <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('budget.perHeadBody')}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead><tr className="border-b border-line text-start text-xs text-ink-soft">
              <th className="py-2 text-start font-medium">{t('nav.events')}</th><th className="py-2 text-start font-medium">{t('budget.price')}</th>
              <th className="py-2 text-end font-medium">{t('vendor.confirmed')}</th><th className="py-2 text-end font-medium">{t('budget.sofar')}</th><th className="py-2 text-end font-medium">{t('budget.ifAll')}</th>
            </tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ e, s, p, now, max }) => (
                <tr key={e.id}>
                  <td className="py-3 font-display text-xl">{eventLabel(e, t)}</td>
                  <td className="py-3"><label className="sr-only" htmlFor={`p-${e.id}`}>{t('budget.price')} {eventLabel(e, t)}</label>
                    <input id={`p-${e.id}`} type="number" min={0} step={100} inputMode="numeric" value={p} onChange={(ev) => setPrice(e.id, Number(ev.target.value))} className={cn(inputCls, 'h-10 w-28')} /></td>
                  <td className="py-3 text-end tabular-nums">{s.confirmed}</td>
                  <td className="py-3 text-end tabular-nums">{rupees(now, lang)}</td>
                  <td className="py-3 text-end tabular-nums text-ink-soft">{rupees(max, lang)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr className="border-t border-ink/30 font-medium"><td className="py-3" colSpan={3}>{t('budget.food')}</td><td className="py-3 text-end tabular-nums">{rupees(foodNow, lang)}</td><td className="py-3 text-end tabular-nums text-ink-soft">{rupees(foodMax, lang)}</td></tr></tfoot>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-soft">{t('budget.ifAllNote')}</p>
      </section>

      <section>
        <h2 className="text-2xl">{t('budget.fixed')}</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {fixed.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span>{c.label}</span>
              <span className="flex items-center gap-2"><span className="tabular-nums">{rupees(c.amount, lang)}</span>
                <Button size="icon" variant="ghost" aria-label={`${t('common.delete')} ${c.label}`} onClick={() => { removeFixed(c.id); toast(t('budget.removed', { name: c.label }), { action: { label: t('common.undo'), onClick: () => restoreFixed(c) } }); }}><Trash size={16} /></Button></span>
            </li>
          ))}
        </ul>
        <form onSubmit={submit} className="mt-3 flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="fx-l">{t('budget.item')}</label>
          <input id="fx-l" value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('budget.item')} className={cn(inputCls, 'w-56')} />
          <label className="sr-only" htmlFor="fx-a">{t('budget.amount')}</label>
          <input id="fx-a" type="number" min={1} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t('budget.amount')} className={cn(inputCls, 'w-36')} />
          <Button type="submit" variant="secondary" className="h-11"><Plus size={16} weight="bold" />{t('common.add')}</Button>
        </form>
      </section>

      <section className="rounded-(--radius-card) bg-sage-600 p-6 text-ivory">
        <p className="text-sm text-ivory/90">{t('budget.total')}</p>
        <p className="mt-1 font-display text-5xl tabular-nums">{rupees(foodNow + fixedTotal, lang)}</p>
        <p className="mt-2 text-sm text-ivory/90">{t('budget.totalMax', { amount: rupees(foodMax + fixedTotal, lang) })}</p>
      </section>
    </div>
  );
}

function GiftsTab() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { gifts, addGift, toggleThanked, removeGift, restoreGift } = useBudget();
  const events = useEvents((s) => s.events);
  const guests = useGuests((s) => s.guests);
  const [from, setFrom] = useState('');
  const [amount, setAmount] = useState('');
  const [eventId, setEventId] = useState('');
  const [note, setNote] = useState('');
  const total = gifts.reduce((n, g) => n + g.amount, 0);
  const waiting = gifts.filter((g) => !g.thanked).length;

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const n = Number(amount);
    if (from.trim().length < 2 || !(n > 0)) return;
    addGift({ from: from.trim(), amount: n, eventId: eventId || undefined, note: note.trim() || undefined });
    setFrom(''); setAmount(''); setNote('');
  };
  const exportCsv = () => {
    download('viyahplanner-gifts.csv', Papa.unparse(gifts.map((g) => ({ from: g.from, amount: g.amount, function: events.find((e) => e.id === g.eventId)?.title ?? '', note: g.note ?? '', thanked: g.thanked ? 'yes' : 'no' }))));
    toast.success(t('toast.saved'));
  };

  return (
    <div className="space-y-8">
      <p className="max-w-xl text-sm text-ink-soft">{t('gifts.sub')}</p>
      <form onSubmit={submit} className="grid gap-2 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
        <div>
          <label className="sr-only" htmlFor="g-from">{t('gifts.from')}</label>
          <input id="g-from" list="guest-names" value={from} onChange={(e) => setFrom(e.target.value)} placeholder={t('gifts.from')} className={inputCls} />
          <datalist id="guest-names">{guests.slice(0, 80).map((g) => <option key={g.id} value={g.name} />)}</datalist>
        </div>
        <div><label className="sr-only" htmlFor="g-amt">{t('budget.amount')}</label><input id="g-amt" type="number" min={1} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t('budget.amount')} className={inputCls} /></div>
        <div><label className="sr-only" htmlFor="g-ev">{t('nav.events')}</label>
          <select id="g-ev" value={eventId} onChange={(e) => setEventId(e.target.value)} className={inputCls}><option value="">{t('gifts.anyFn')}</option>{events.map((e) => <option key={e.id} value={e.id}>{eventLabel(e, t)}</option>)}</select></div>
        <Button type="submit" className="h-11"><Plus size={16} weight="bold" />{t('common.add')}</Button>
        <div className="sm:col-span-4"><label className="sr-only" htmlFor="g-note">{t('gifts.note')}</label><input id="g-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('gifts.note')} className={inputCls} /></div>
      </form>

      {gifts.length === 0 ? (
        <EmptyState icon={HandHeart} title={t('gifts.emptyTitle')} description={t('gifts.emptyBody')} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm"><span className="font-display text-3xl tabular-nums">{rupees(total, lang)}</span> <span className="text-ink-soft">· {t('gifts.toThank', { count: waiting })}</span></p>
            <Button variant="secondary" size="sm" onClick={exportCsv}><DownloadSimple size={16} />{t('guests.export')}</Button>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {gifts.map((g) => {
              const ev = events.find((e) => e.id === g.eventId);
              return (
                <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{g.from} <span className="font-normal text-ink-soft tabular-nums">· {rupees(g.amount, lang)}</span></p>
                    <p className="text-xs text-ink-soft">{[ev && eventLabel(ev, t), g.note].filter(Boolean).join(' · ')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleThanked(g.id)} aria-pressed={g.thanked} className={cn('inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold', g.thanked ? 'border-sage-600 bg-sage-100 text-sage-700' : 'border-gold-500/60 bg-gold-100 text-gold-700')}>
                      {g.thanked && <Check size={12} weight="bold" />}{g.thanked ? t('gifts.thanked') : t('gifts.notThanked')}
                    </button>
                    <Button size="icon" variant="ghost" aria-label={`${t('common.delete')} ${g.from}`} onClick={() => { removeGift(g.id); toast(t('budget.removed', { name: g.from }), { action: { label: t('common.undo'), onClick: () => restoreGift(g) } }); }}><Trash size={16} /></Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export default function Budget() {
  const { t } = useTranslation();
  return (
    <div>
      <p className="eyebrow">{t('nav.budget')}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{t('budget.title')}</h1>
      <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('budget.sub')}</p>
      <div className="gold-rule my-6" />
      <Tabs.Root defaultValue="costs">
        <Tabs.List data-tour="budget-tabs" className="mb-7 flex gap-6 border-b border-line" aria-label={t('budget.title')}>
          <Tabs.Trigger value="costs" className={tab}><Wallet size={16} className="me-1.5 inline" />{t('budget.costs')}</Tabs.Trigger>
          <Tabs.Trigger value="gifts" className={tab}><HandHeart size={16} className="me-1.5 inline" />{t('gifts.title')}</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="costs"><CostsTab /></Tabs.Content>
        <Tabs.Content value="gifts"><GiftsTab /></Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
