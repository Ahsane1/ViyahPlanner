import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MagicWand, Plus, DownloadSimple, Printer, Eraser, Table, Lock, Cube, GridFour } from '@phosphor-icons/react';
import { Button, ConfirmDialog, EmptyState, toast } from '@/components/ui';
import { SeatingBoard } from '@/features/seating/SeatingBoard';
import { Hall3DView } from '@/features/seating/Hall3DView';
import { SeatingSummary } from '@/features/seating/SeatingSummary';
import { TableDrawer } from '@/features/seating/TableDrawer';
import { GenerateDialog } from '@/features/seating/GenerateDialog';
import { useEvents } from '@/stores/eventStore';
import { useGuests } from '@/stores/guestStore';
import { useSeating } from '@/stores/seatingStore';
import { useSession } from '@/stores/sessionStore';
import { useUi } from '@/stores/uiStore';
import { eventStats } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import { exportSeating } from '@/lib/csv';
import { formatDate } from '@/lib/format';
import { summarize, tableLoads } from '@/lib/seating';
import { cn } from '@/lib/utils';

export default function Seating() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const [params, setParams] = useSearchParams();
  const { events, activeEventId } = useEvents();
  const guests = useGuests((s) => s.guests);
  const { tables: allTables, assignments, assign, addTable, autoSeat, clearEvent } = useSeating();
  const editable = useSession((s) => s.can)('seating');

  const [openId, setOpenId] = useState<string | null>(null);
  const [generate, setGenerate] = useState(false);
  const [clearing, setClearing] = useState(false);
  const view = params.get('view') === '3d' ? '3d' : '2d';

  const sorted = useMemo(() => [...events].sort((a, b) => a.date.localeCompare(b.date)), [events]);
  const wanted = params.get('event') ?? (activeEventId !== 'all' ? activeEventId : undefined);
  const event = sorted.find((e) => e.id === wanted) ?? sorted[0];

  const tables = useMemo(() => allTables.filter((x) => x.eventId === event?.id), [allTables, event?.id]);
  const loads = useMemo(() => (event ? tableLoads(event.id, tables, guests, assignments) : new Map()), [event, tables, guests, assignments]);
  const summary = useMemo(() => (event ? summarize(event.id, tables, guests, assignments) : null), [event, tables, guests, assignments]);

  if (!event || !summary) {
    return <EmptyState icon={Table} title={t('nav.seating')} description={t('seat.noEvents')} />;
  }

  const stats = eventStats(event, guests);
  const name = eventLabel(event, t);

  /** Seating over capacity is allowed (venues add a chair), but never silently. */
  const seat = (guestId: string, tableId: string | null) => {
    const load = tableId ? loads.get(tableId) : undefined;
    const party = summary.unseated.find((p) => p.guest.id === guestId);
    if (load && party && load.seated + party.heads > load.table.capacity) {
      toast.warning(t('seat.toastOver', { name: load.table.name, count: load.seated + party.heads - load.table.capacity }));
    }
    assign(event.id, guestId, tableId);
  };

  const runAuto = () => {
    const { seated, left } = autoSeat(event.id);
    if (seated === 0) toast.warning(t('seat.toastNoRoom'));
    else if (left > 0) toast.warning(t('seat.toastAutoPartial', { seated, left }));
    else toast.success(t('seat.toastAuto', { seated }));
  };

  const add = () => { const id = addTable(event.id, t('seat.table')); setOpenId(id); };
  const hasSeated = summary.seated > 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t('nav.seating')}</p>
          <h1 className="mt-1 text-4xl sm:text-5xl">{t('seat.title')}</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('seat.sub')}</p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          {editable && (
            <>
              <Button onClick={runAuto} disabled={tables.length === 0 || summary.unseated.length === 0}><MagicWand size={16} />{t('seat.auto')}</Button>
              <Button variant="secondary" onClick={() => (tables.length ? add() : setGenerate(true))}><Plus size={16} weight="bold" />{t('seat.addTable')}</Button>
            </>
          )}
          <Button variant="secondary" onClick={() => { exportSeating(event, tables, guests, assignments); toast.success(t('toast.saved')); }} disabled={tables.length === 0}><DownloadSimple size={16} />{t('seat.export')}</Button>
          <Link to={`/app/seating/print?event=${event.id}`} className="inline-flex h-10 items-center gap-2 rounded-(--radius-control) px-4 text-sm font-medium hover:bg-sage-100"><Printer size={16} />{t('sprint.open')}</Link>
        </div>
      </div>
      <div className="gold-rule my-6" />

      {/* Seating is per function: pick which hall you are planning. */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <div role="tablist" aria-label={t('nav.events')} className="-mx-1 flex min-w-0 gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {sorted.map((e) => {
          const on = e.id === event.id;
          return (
            <button
              key={e.id} role="tab" aria-selected={on} onClick={() => { setParams(view === '3d' ? { event: e.id, view } : { event: e.id }, { replace: true }); setOpenId(null); }}
              className={cn('shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors', on ? 'border-ink bg-ink text-ivory' : 'border-line bg-paper text-ink-soft hover:border-sage-300 hover:text-ink')}
            >
              {eventLabel(e, t)}
            </button>
          );
        })}
      </div>
      {tables.length > 0 && (
        <div role="group" aria-label={t('seat.viewLabel')} className="inline-flex rounded-full border border-line bg-paper p-0.5">
          {([['2d', GridFour, 'seat.view2d'], ['3d', Cube, 'seat.view3d']] as const).map(([v, Icon, key]) => (
            <button
              key={v} aria-pressed={view === v}
              onClick={() => setParams(v === '3d' ? { event: event.id, view: '3d' } : { event: event.id }, { replace: true })}
              className={cn('inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors', view === v ? 'bg-ink text-ivory' : 'text-ink-soft hover:text-ink')}
            >
              <Icon size={16} aria-hidden />{t(key)}
            </button>
          ))}
        </div>
      )}
      </div>
      <p className="mb-5 text-sm text-ink-soft">{name}, {formatDate(event.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}. {event.venue}</p>

      {!editable && (
        <p className="mb-5 flex items-center gap-2 rounded-(--radius-control) bg-gold-100 px-3 py-2 text-sm text-gold-700 print:hidden"><Lock size={16} weight="bold" />{t('seat.readOnly')}</p>
      )}

      {tables.length === 0 ? (
        <EmptyState
          icon={Table} title={t('seat.emptyTitle', { name })} description={t('seat.emptyBody', { cap: event.capacity })}
          action={editable ? <Button onClick={() => setGenerate(true)}><Plus size={16} weight="bold" />{t('seat.createTables')}</Button> : undefined}
        />
      ) : (
        <div className="space-y-8">
          <SeatingSummary summary={summary} stats={stats} editable={editable} onOpenTable={setOpenId} onAddTable={add} onRelease={(id) => assign(event.id, id, null)} />
          {view === '3d'
            ? <Hall3DView loads={loads} openId={openId} onOpen={setOpenId} on2D={() => setParams({ event: event.id }, { replace: true })} />
            : <SeatingBoard loads={loads} unseated={summary.unseated} editable={editable} openId={openId} onOpen={setOpenId} onSeat={seat} />}
          {editable && hasSeated && (
            <Button variant="ghost" size="sm" className="print:hidden" onClick={() => setClearing(true)}><Eraser size={16} />{t('seat.clear')}</Button>
          )}
        </div>
      )}

      <TableDrawer load={openId ? loads.get(openId) : undefined} allLoads={[...loads.values()]} eventId={event.id} editable={editable} onClose={() => setOpenId(null)} />
      <GenerateDialog key={event.id} event={event} open={generate} onOpenChange={setGenerate} />
      <ConfirmDialog open={clearing} onOpenChange={setClearing} title={t('seat.clearTitle', { name })} description={t('seat.clearBody')} confirmLabel={t('seat.clear')} onConfirm={() => { clearEvent(event.id); toast(t('seat.toastCleared')); }} />
    </div>
  );
}
