import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Tabs from '@radix-ui/react-tabs';
import { Printer, ArrowLeft } from '@phosphor-icons/react';
import { Button, EmptyState } from '@/components/ui';
import { Ornament } from '@/components/shared/Ornament';
import { useEvents } from '@/stores/eventStore';
import { useGuests } from '@/stores/guestStore';
import { useSeating } from '@/stores/seatingStore';
import { useWedding } from '@/stores/weddingStore';
import { tableLoads } from '@/lib/seating';
import { eventLabel } from '@/lib/events';
import { Table } from '@phosphor-icons/react';

const tab = 'border-b-2 border-transparent pb-3 text-sm text-ink-soft hover:text-ink data-[state=active]:border-gold-500 data-[state=active]:font-medium data-[state=active]:text-ink';

/** Printable seating chart (one block per table) and place cards (one per household, cut along the dashed line). */
export default function SeatingPrint() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const events = useEvents((s) => s.events);
  const guests = useGuests((s) => s.guests);
  const { tables, assignments } = useSeating();
  const { bride, groom } = useWedding();
  const event = events.find((e) => e.id === params.get('event')) ?? events[0];
  const loads = useMemo(() => (event ? [...tableLoads(event.id, tables.filter((x) => x.eventId === event.id), guests, assignments).values()].filter((l) => l.parties.length) : []), [event, tables, guests, assignments]);

  if (!event) return <EmptyState icon={Table} title={t('nav.seating')} description={t('seat.noEvents')} />;
  const name = eventLabel(event, t);
  const sorted = [...loads].sort((a, b) => a.table.name.localeCompare(b.table.name, undefined, { numeric: true }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to={`/app/seating?event=${event.id}`} className="inline-flex items-center gap-2 text-sm text-sage-700 underline underline-offset-4"><ArrowLeft size={16} className="rtl:-scale-x-100" />{t('nav.seating')}</Link>
        <Button onClick={() => window.print()} disabled={!sorted.length}><Printer size={16} />{t('ev.print')}</Button>
      </div>
      <h1 className="mt-4 text-4xl sm:text-5xl">{t('sprint.title', { name })}</h1>
      <p className="mt-1 max-w-xl text-sm text-ink-soft print:hidden">{t('sprint.sub')}</p>
      <div className="gold-rule my-6" />

      {sorted.length === 0 ? <EmptyState icon={Table} title={t('sprint.emptyTitle')} description={t('sprint.emptyBody')} /> : (
        <Tabs.Root defaultValue="chart">
          <Tabs.List className="mb-6 flex gap-6 border-b border-line print:hidden" aria-label={t('sprint.title', { name })}>
            <Tabs.Trigger value="chart" className={tab}>{t('sprint.chart')}</Tabs.Trigger>
            <Tabs.Trigger value="cards" className={tab}>{t('sprint.cards')}</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="chart">
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {sorted.map((l) => (
                <section key={l.table.id} className="break-inside-avoid border-t border-gold-500/60 pt-3">
                  <h2 className="text-2xl">{l.table.name} <span className="text-base text-ink-soft">· {l.seated}/{l.table.capacity}</span></h2>
                  <ul className="mt-1 text-sm">{l.parties.map((p) => <li key={p.guest.id} className="flex justify-between py-0.5"><span>{p.guest.name}</span><span className="text-ink-soft">{p.heads}</span></li>)}</ul>
                </section>
              ))}
            </div>
          </Tabs.Content>
          <Tabs.Content value="cards">
            <ul className="grid grid-cols-2 gap-0">
              {sorted.flatMap((l) => l.parties.map((p) => (
                <li key={l.table.id + p.guest.id} className="relative flex h-52 break-inside-avoid flex-col items-center justify-center overflow-hidden border border-dashed border-ink/30 p-4 text-center">
                  <Ornament className="absolute inset-0 text-gold-500 opacity-[0.12]" color="currentColor" />
                  <p className="relative text-[10px] uppercase tracking-[0.25em] text-ink-soft rtl:tracking-normal">{bride} &amp; {groom}</p>
                  <p className="relative mt-3 font-display text-3xl leading-tight">{p.guest.name}</p>
                  <div className="relative my-3 h-px w-16 bg-gold-500" />
                  <p className="relative text-sm">{l.table.name} · {name}</p>
                </li>
              )))}
            </ul>
          </Tabs.Content>
        </Tabs.Root>
      )}
    </div>
  );
}
