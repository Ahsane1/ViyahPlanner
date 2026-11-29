import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from 'react-i18next';
import { CheckCircle, WarningCircle, WarningDiamond } from '@phosphor-icons/react';
import { SIZE, seatDots, type TableLoad } from '@/lib/seating';
import { cn } from '@/lib/utils';

interface Props { load: TableLoad; editable: boolean; selected: boolean; onOpen: () => void }

/** One table on the hall floor: draggable to rearrange, droppable for guests, with a chair dot per seat. */
export function TableNode({ load, editable, selected, onOpen }: Props) {
  const { t } = useTranslation();
  const { table, seated, over, state, free, declined } = load;
  const { w, h } = SIZE[table.shape];

  const drop = useDroppable({ id: `drop:${table.id}`, data: { type: 'table', tableId: table.id } });
  const drag = useDraggable({ id: `move:${table.id}`, data: { type: 'move', tableId: table.id }, disabled: !editable });

  // While a household is being dragged, preview what this table would look like after the drop.
  const incoming = drop.active?.data.current?.type === 'party' ? (drop.active.data.current.heads as number) : 0;
  const hovering = drop.isOver && incoming > 0;
  const wouldOver = hovering && seated + incoming > table.capacity;

  const dots = seatDots(table.shape, table.capacity);
  const status =
    state === 'over' ? t('seat.over', { count: over }) : state === 'full' ? t('seat.full') : t('seat.free', { count: free });
  const Icon = state === 'over' ? WarningCircle : state === 'full' ? CheckCircle : null;

  return (
    <div
      ref={(el) => { drop.setNodeRef(el); drag.setNodeRef(el); drag.setActivatorNodeRef(el); }}
      {...drag.attributes}
      {...(editable ? drag.listeners : {})}
      role="group"
      aria-roledescription={editable ? t('seat.draggableTable') : undefined}
      aria-label={`${table.name}: ${t('seat.seated', { seated, cap: table.capacity })}, ${status}`}
      style={{ left: table.x, top: table.y, width: w, height: h, transform: CSS.Translate.toString(drag.transform), touchAction: editable ? 'none' : undefined }}
      className={cn('absolute select-none', editable && 'cursor-grab active:cursor-grabbing', drag.isDragging && 'z-20')}
    >
      <svg width={w} height={h} className="pointer-events-none absolute inset-0" aria-hidden>
        {table.shape === 'round'
          ? <circle cx={w / 2} cy={h / 2} r={w / 2 - 22} className={cn('transition-colors', state === 'over' || wouldOver ? 'fill-terracotta-100 stroke-terracotta-600' : hovering ? 'fill-sage-100 stroke-sage-600' : 'fill-paper stroke-sage-300')} strokeWidth={selected || hovering ? 2.5 : 1.5} />
          : <rect x={14} y={20} width={w - 28} height={h - 40} rx={10} className={cn('transition-colors', state === 'over' || wouldOver ? 'fill-terracotta-100 stroke-terracotta-600' : hovering ? 'fill-sage-100 stroke-sage-600' : 'fill-paper stroke-sage-300')} strokeWidth={selected || hovering ? 2.5 : 1.5} />}
        {dots.map((d, i) => (
          <circle
            key={i} cx={d.cx} cy={d.cy} r={5}
            className={i < Math.min(seated, table.capacity) ? (state === 'over' || wouldOver ? 'fill-terracotta-600' : 'fill-sage-600') : 'fill-sage-100 stroke-sage-300'}
            strokeWidth={1}
          />
        ))}
      </svg>

      <button
        type="button"
        onClick={onOpen}
        // A tap opens the table. A drag that starts here still moves it (the sensor waits for 6px of movement).
        className="absolute inset-0 m-auto flex h-fit w-[78%] flex-col items-center rounded px-1 py-0.5 text-center hover:bg-sage-100/70"
        style={{ maxWidth: w - 40 }}
      >
        <span className="w-full truncate font-display text-base leading-tight">{table.name}</span>
        <span className="text-xs tabular-nums text-ink-soft">{seated}/{table.capacity}</span>
        <span className={cn('inline-flex items-center gap-0.5 text-[11px] font-semibold leading-tight', state === 'over' ? 'text-terracotta-600' : state === 'full' ? 'text-sage-700' : 'text-ink-soft')}>
          {Icon && <Icon size={12} weight="bold" aria-hidden />}{status}
        </span>
      </button>

      {declined.length > 0 && (
        <span className="absolute -end-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-gold-100 text-gold-700 ring-1 ring-gold-500" title={t('seat.declinedHolds', { count: declined.length })}>
          <WarningDiamond size={14} weight="bold" aria-label={t('seat.declinedHolds', { count: declined.length })} />
        </span>
      )}
      {wouldOver && (
        <span className="absolute inset-x-0 -bottom-6 text-center text-xs font-semibold text-terracotta-600">{t('seat.dropOver', { count: seated + incoming - table.capacity })}</span>
      )}
    </div>
  );
}
