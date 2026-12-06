import { useMemo, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';
import { DotsSixVertical, MagnifyingGlass, CheckCircle } from '@phosphor-icons/react';
import { RsvpBadge, Tag, inputCls } from '@/components/ui';
import type { Party, TableLoad } from '@/lib/seating';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'bride' | 'groom' | 'vip';

/** The "seat at" menu is the non-drag route: it works on phones, with a keyboard and with a screen reader. */
export function SeatSelect({ party, loads, current, onPick, label }: { party: Party; loads: TableLoad[]; current?: string; onPick: (tableId: string | null) => void; label: string }) {
  const { t } = useTranslation();
  return (
    <select
      aria-label={label}
      value={current ?? ''}
      onChange={(e) => onPick(e.target.value || null)}
      className="h-9 w-full rounded-(--radius-control) border border-ink/20 bg-paper px-2 text-sm focus:border-sage-600 focus:outline-none focus:ring-2 focus:ring-sage-300/60"
    >
      <option value="">{current ? t('seat.unseat') : t('seat.chooseTable')}</option>
      {loads.map((l) => {
        const fits = l.free >= party.heads || l.table.id === current;
        return <option key={l.table.id} value={l.table.id}>{l.table.name} ({fits ? t('seat.free', { count: l.free }) : t('seat.tooSmall')})</option>;
      })}
    </select>
  );
}

function TrayItem({ party, loads, editable, onPick }: { party: Party; loads: TableLoad[]; editable: boolean; onPick: (tableId: string | null) => void }) {
  const { t } = useTranslation();
  const { guest } = party;
  const drag = useDraggable({ id: `party:${guest.id}`, data: { type: 'party', guestId: guest.id, heads: party.heads }, disabled: !editable });
  const biggest = Math.max(0, ...loads.map((l) => l.table.capacity));
  return (
    <li ref={drag.setNodeRef} className={cn('party-card rounded-(--radius-card) border border-line bg-paper p-3 transition-shadow hover:shadow-soft', drag.isDragging && 'opacity-40')}>
      <div className="flex items-start gap-2">
        {editable && (
          <button
            type="button" {...drag.attributes} {...drag.listeners} style={{ touchAction: 'none' }}
            aria-label={t('seat.dragGuest', { name: guest.name })}
            className="-ms-1 mt-0.5 cursor-grab rounded p-1 text-ink-soft hover:bg-sage-100 active:cursor-grabbing"
          >
            <DotsSixVertical size={18} weight="bold" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{guest.name}</p>
          <p className="text-xs text-ink-soft">{t('rsvp.people', { count: party.heads })}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <RsvpBadge status={party.invite.status} />
            {guest.tags.includes('vip') && <Tag>{t('tags.vip')}</Tag>}
            {guest.tags.includes('elders') && <Tag>{t('tags.elders')}</Tag>}
            <Tag>{t(`tags.${guest.side}`)}</Tag>
          </div>
        </div>
      </div>
      {editable && (
        <div className="mt-2.5">
          {party.heads > biggest && loads.length > 0
            ? <p className="text-xs font-medium text-terracotta-600">{t('seat.biggerThanTable', { count: party.heads })}</p>
            : null}
          <SeatSelect party={party} loads={loads} onPick={onPick} label={t('seat.seatAt', { name: guest.name })} />
        </div>
      )}
    </li>
  );
}

export function GuestTray({ parties, loads, editable, onPick }: { parties: Party[]; loads: TableLoad[]; editable: boolean; onPick: (guestId: string, tableId: string | null) => void }) {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return parties
      .filter((p) => (filter === 'all' ? true : filter === 'vip' ? p.guest.tags.includes('vip') : p.guest.side === filter))
      .filter((p) => !s || `${p.guest.name} ${p.guest.household ?? ''}`.toLowerCase().includes(s))
      .sort((a, b) => Number(a.invite.status === 'pending') - Number(b.invite.status === 'pending') || a.guest.name.localeCompare(b.guest.name));
  }, [parties, q, filter]);

  const chips: Filter[] = ['all', 'bride', 'groom', 'vip'];
  return (
    <section aria-labelledby="tray-h" className="flex flex-col">
      <h2 id="tray-h" className="text-2xl">{t('seat.needSeat')} <span className="text-ink-soft">({parties.length})</span></h2>
      <div className="relative mt-3">
        <MagnifyingGlass size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-soft" />
        <input className={cn(inputCls, 'ps-9')} placeholder={t('seat.searchTray')} aria-label={t('seat.searchTray')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div role="group" aria-label={t('guests.tag')} className="mt-2 flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)} className={cn('rounded-full border px-3 py-1 text-xs transition-colors', filter === c ? 'border-ink bg-ink text-ivory' : 'border-line bg-paper text-ink-soft hover:border-sage-300')}>
            {c === 'all' ? t('common.all') : t(c === 'vip' ? 'tags.vip' : `tags.${c}`)}
          </button>
        ))}
      </div>
      {parties.length === 0 ? (
        <p className="mt-6 flex items-center gap-2 rounded-(--radius-card) bg-sage-100 p-4 text-sm text-sage-700"><CheckCircle size={20} weight="bold" />{t('seat.allSeated')}</p>
      ) : shown.length === 0 ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guests.noneBody')}</p>
      ) : (
        <ul className="mt-3 max-h-[34rem] space-y-2 overflow-y-auto pe-1">
          {shown.map((p) => <TrayItem key={p.guest.id} party={p} loads={loads} editable={editable} onPick={(tid) => onPick(p.guest.id, tid)} />)}
        </ul>
      )}
    </section>
  );
}
