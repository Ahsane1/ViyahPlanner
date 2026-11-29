import type { HeaderContext } from '@tanstack/react-table';
import { CaretUp, CaretDown, CaretUpDown } from '@phosphor-icons/react';
import type { Guest } from '@/types';

/** Clickable sortable header with a direction indicator. */
export const createColumnHeader = (label: string) =>
  function Header({ column }: HeaderContext<Guest, unknown>) {
    const s = column.getIsSorted();
    return (
      <button onClick={column.getToggleSortingHandler()} className="inline-flex items-center gap-1 uppercase tracking-wide rtl:tracking-normal hover:text-ink">
        {label}
        {s === 'asc' ? <CaretUp size={12} weight="bold" /> : s === 'desc' ? <CaretDown size={12} weight="bold" /> : <CaretUpDown size={12} className="opacity-50" />}
      </button>
    );
  };
