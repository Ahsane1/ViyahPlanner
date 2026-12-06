import { useMemo, useState } from 'react';
import { createColumnHeader } from './columnHeader';
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';
import { Tag, Button } from '@/components/ui';
import { InviteChip } from '@/components/shared/InviteChip';
import { useEvents } from '@/stores/eventStore';
import { heads } from '@/lib/stats';
import { eventLabel } from '@/lib/events';
import type { Guest } from '@/types';

export function GuestTable({ data, onOpen }: { data: Guest[]; onOpen: (id: string) => void }) {
  const { t } = useTranslation();
  const { events, activeEventId } = useEvents();
  const [sorting, setSorting] = useState<SortingState>([]);
  const order = useMemo(() => Object.fromEntries([...events].sort((a, b) => a.date.localeCompare(b.date)).map((e, i) => [e.id, i])), [events]);
  const scoped = (g: Guest) => (activeEventId === 'all' ? g.invites : g.invites.filter((i) => i.eventId === activeEventId));
  const people = (g: Guest) => (scoped(g)[0] ? heads(scoped(g)[0]) : 0);

  const columns = useMemo<ColumnDef<Guest>[]>(() => [
    {
      id: 'name', accessorFn: (g) => g.name, header: createColumnHeader(t('guests.name')),
      cell: ({ row: { original: g } }) => (
        <button onClick={() => onOpen(g.id)} className="text-start">
          <span className="block font-medium underline-offset-4 hover:underline">{g.name}</span>
          <span className="block text-xs text-ink-soft">{g.household}</span>
        </button>
      ),
    },
    { id: 'side', accessorFn: (g) => g.side, header: createColumnHeader(t('guests.side')), cell: ({ row }) => <span className="text-ink-soft">{t(`tags.${row.original.side}`)}</span> },
    { id: 'tags', enableSorting: false, header: () => t('guests.tags'), cell: ({ row }) => <div className="flex flex-wrap gap-1">{row.original.tags.map((x) => <Tag key={x}>{t(`tags.${x}`)}</Tag>)}</div> },
    {
      id: 'invited', enableSorting: false, header: () => t('guests.invited'),
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {[...scoped(row.original)].sort((a, b) => order[a.eventId] - order[b.eventId]).map((i) => {
            const ev = events.find((e) => e.id === i.eventId);
            return ev ? <InviteChip key={i.eventId} kind={ev.kind} label={eventLabel(ev, t)} status={i.status} /> : null;
          })}
        </div>
      ),
    },
    { id: 'people', accessorFn: people, header: createColumnHeader(t('guests.headcount')), cell: ({ getValue }) => <span className="tabular-nums">{getValue<number>()}</span> },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t, events, activeEventId, order, onOpen]);

  const table = useReactTable({
    data, columns, state: { sorting }, onSortingChange: setSorting, initialState: { pagination: { pageSize: 12 } },
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
  });
  const { pageIndex } = table.getState().pagination;

  return (
    <div>
      <div className="overflow-x-auto rounded-(--radius-card) border border-line bg-paper">
        <table className="w-full min-w-[44rem] text-sm">
          <thead className="border-b border-line bg-sage-100/50 text-start">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} scope="col" className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-soft rtl:tracking-normal"
                    aria-sort={h.column.getIsSorted() === 'asc' ? 'ascending' : h.column.getIsSorted() === 'desc' ? 'descending' : undefined}>
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-line">
            {table.getRowModel().rows.map((r) => (
              <tr key={r.id} className="hover:bg-ivory">
                {r.getVisibleCells().map((c) => <td key={c.id} className="px-4 py-3 align-top">{flexRender(c.column.columnDef.cell, c.getContext())}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.getPageCount() > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-ink-soft">
          <span>{t('guests.page', { n: pageIndex + 1, total: table.getPageCount() })}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>{t('guests.prev')}</Button>
            <Button size="sm" variant="secondary" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>{t('guests.next')}</Button>
          </div>
        </div>
      )}
    </div>
  );
}

