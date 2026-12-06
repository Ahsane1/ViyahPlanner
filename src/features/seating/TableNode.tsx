import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from 'react-i18next';
import { CheckCircle, WarningCircle, WarningDiamond, PencilSimple, Trash, ArrowClockwise } from '@phosphor-icons/react';
import { SIZE, STACKED_SHAPES, seatDots, type TableLoad } from '@/lib/seating';
import { useSeating } from '@/stores/seatingStore';
import { cn } from '@/lib/utils';

interface Props { load: TableLoad; editable: boolean; selected: boolean; zoom?: number; onOpen: () => void; onDelete: () => void }

/** One table on the hall floor: draggable to rearrange, droppable for guests, with a chair dot per seat. */
export function TableNode({ load, editable, selected, zoom = 1, onOpen, onDelete }: Props) {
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
  const stacked = STACKED_SHAPES.includes(table.shape);
  const rotation = table.rotation ?? 0;
  const tone = cn('transition-colors', state === 'over' || wouldOver ? 'fill-terracotta-100 stroke-terracotta-600' : hovering ? 'fill-sage-100 stroke-sage-600' : 'fill-paper stroke-sage-300');
  const sw = selected || hovering ? 2.5 : 1.5;
  const chairCount = Math.min(table.capacity, 12);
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
      style={{ left: table.x, top: table.y, width: w, height: h, transform: CSS.Translate.toString(drag.transform ? { ...drag.transform, x: drag.transform.x / zoom, y: drag.transform.y / zoom } : null), touchAction: editable ? 'none' : undefined }}
      className={cn('group/table absolute select-none hover:z-30 focus-within:z-30', editable && 'cursor-grab active:cursor-grabbing', drag.isDragging && 'z-20')}
    >
      <div className="pointer-events-none absolute inset-0 transition-transform duration-300" style={{ transform: `rotate(${rotation}deg)` }}>
      <svg width={w} height={h} className="absolute inset-0" aria-hidden>
        {table.shape === 'round' && <circle cx={w / 2} cy={h / 2} r={w / 2 - 22} className={tone} strokeWidth={sw} />}
        {table.shape === 'long' && <rect x={14} y={20} width={w - 28} height={h - 40} rx={10} className={tone} strokeWidth={sw} />}
        {table.shape === 'sofa' && <>
          <rect x={10} y={6} width={w - 20} height={30} rx={14} className={tone} strokeWidth={sw} />
          <rect x={4} y={22} width={18} height={44} rx={9} className={tone} strokeWidth={sw} />
          <rect x={w - 22} y={22} width={18} height={44} rx={9} className={tone} strokeWidth={sw} />
          <rect x={20} y={28} width={w - 40} height={38} rx={9} className={tone} strokeWidth={sw} />
        </>}
        {table.shape === 'chairs' && Array.from({ length: chairCount }, (_, i) => {
          const cw = Math.min(30, (w - 24) / chairCount - 4);
          const cx = 12 + ((w - 24) * (i + 0.5)) / chairCount;
          return <g key={i}><rect x={cx - cw / 2} y={10} width={cw} height={44} rx={8} className={tone} strokeWidth={sw} /><circle cx={cx} cy={10} r={3.2} className="fill-gold-500" /></g>;
        })}
        {table.shape === 'couple' && <>
          <path d={`M12 66V32Q12 8 ${w / 2} 8Q${w - 12} 8 ${w - 12} 32V66Z`} className={tone} strokeWidth={sw} />
          <rect x={18} y={34} width={w - 36} height={32} rx={10} className={tone} strokeWidth={sw} />
          <rect x={w / 2 - 5} y={11} width={10} height={10} rx={2} transform={`rotate(45 ${w / 2} 16)`} className="fill-gold-500" />
        </>}
        {dots.map((d, i) => (
          <circle
            key={i} cx={d.cx} cy={d.cy} r={5}
            className={i < Math.min(seated, table.capacity) ? (state === 'over' || wouldOver ? 'fill-terracotta-600' : 'fill-sage-600') : 'fill-sage-100 stroke-sage-300'}
            strokeWidth={1}
          />
        ))}
      </svg>
      </div>

      <button
        type="button"
        onClick={onOpen}
        // A tap opens the table. A drag that starts here still moves it (the sensor waits for 6px of movement).
        className={cn('absolute flex h-fit flex-col items-center rounded px-1 py-0.5 text-center hover:bg-sage-100/70', stacked ? 'inset-x-0 bottom-0 mx-auto w-[88%]' : 'inset-0 m-auto w-[78%]')}
        style={{ maxWidth: w - 40 }}
      >
        <span className="w-full truncate font-display text-base leading-tight">{table.name}</span>
        <span className="text-xs tabular-nums text-ink-soft">{seated}/{table.capacity}</span>
        <span className={cn('inline-flex items-center gap-0.5 text-[11px] font-semibold leading-tight', state === 'over' ? 'text-terracotta-600' : state === 'full' ? 'text-sage-700' : 'text-ink-soft')}>
          {Icon && <Icon size={12} weight="bold" aria-hidden />}{status}
        </span>
      </button>

      {editable && !drag.isDragging && <div className="table-quick-actions absolute start-1/2 top-full z-30 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-line bg-paper p-1 shadow-lift" onPointerDown={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        <button type="button" className="flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-semibold text-sage-700 hover:bg-sage-100" onClick={() => useSeating.getState().updateTable(table.id, { rotation: (rotation + 90) % 360 })} aria-label={`${t('seat.rotateBy')} — ${table.name}`}><ArrowClockwise size={15} />{t('seat.rotate')}</button>
        <button type="button" className="flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-semibold text-sage-700 hover:bg-sage-100" onClick={onOpen} aria-label={`${t('upgrade.editSeats')} — ${table.name}`}><PencilSimple size={15} />{t('upgrade.editSeats')}</button>
        <button type="button" className="flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-terracotta-600 hover:bg-terracotta-100" onClick={onDelete} aria-label={`${t('common.delete')} — ${table.name}`}><Trash size={15} />{t('common.delete')}</button>
      </div>}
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
