import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from 'react-i18next';
import { ArrowClockwise, Trash } from '@phosphor-icons/react';
import { ITEM_SIZE } from '@/lib/seating';
import { useSeating } from '@/stores/seatingStore';
import { cn } from '@/lib/utils';
import type { HallItem } from '@/types';

interface Props { item: HallItem; editable: boolean; zoom?: number; onDelete: () => void }

/** A stage on the hall floor. Decor only: it can be moved, turned and removed, and never holds guests. */
export function HallItemNode({ item, editable, zoom = 1, onDelete }: Props) {
  const { t } = useTranslation();
  const { w, h } = ITEM_SIZE[item.kind];
  const drag = useDraggable({ id: `item:${item.id}`, data: { type: 'move-item', itemId: item.id }, disabled: !editable });
  const rotation = item.rotation ?? 0;
  const stroke = 'stroke-gold-500';

  return (
    <div
      ref={drag.setNodeRef}
      {...drag.attributes}
      {...(editable ? drag.listeners : {})}
      role="group"
      aria-roledescription={editable ? t('seat.draggableTable') : undefined}
      aria-label={`${item.name}: ${t('seat.noGuests')}`}
      style={{ left: item.x, top: item.y, width: w, height: h, transform: CSS.Translate.toString(drag.transform ? { ...drag.transform, x: drag.transform.x / zoom, y: drag.transform.y / zoom } : null), touchAction: editable ? 'none' : undefined }}
      className={cn('group/table absolute select-none hover:z-30 focus-within:z-30', editable && 'cursor-grab active:cursor-grabbing', drag.isDragging && 'z-20')}
    >
      <div className="pointer-events-none absolute inset-0 transition-transform duration-300" style={{ transform: `rotate(${rotation}deg)` }}>
        <svg width={w} height={h} aria-hidden className="absolute inset-0 overflow-visible">
          <defs>
            <linearGradient id={`st-${item.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--color-gold-100)" /><stop offset="1" stopColor="var(--color-champagne-400)" stopOpacity=".55" /></linearGradient>
          </defs>
          {item.kind === 'stage-round' && <>
            <circle cx={w / 2} cy={h / 2} r={w / 2 - 6} fill={`url(#st-${item.id})`} className={stroke} strokeWidth={2} />
            <circle cx={w / 2} cy={h / 2} r={w / 2 - 24} fill="none" className={stroke} strokeWidth={1} strokeDasharray="3 5" />
            <circle cx={w / 2} cy={h / 2} r={w / 2 - 44} fill="none" className={stroke} strokeWidth={1} />
          </>}
          {item.kind === 'stage-long' && <>
            <rect x={6} y={10} width={w - 12} height={h - 20} rx={14} fill={`url(#st-${item.id})`} className={stroke} strokeWidth={2} />
            {Array.from({ length: 7 }, (_, i) => <line key={i} x1={26 + i * ((w - 52) / 6)} x2={26 + i * ((w - 52) / 6)} y1={h - 26} y2={h - 18} className={stroke} strokeWidth={1.5} />)}
          </>}
          {item.kind === 'stage-elevated' && <>
            <rect x={4} y={18} width={w - 8} height={h - 22} rx={8} className="fill-gold-100 stroke-gold-500" strokeWidth={1.5} opacity={0.6} />
            <rect x={14} y={10} width={w - 28} height={h - 32} rx={8} className="fill-gold-100 stroke-gold-500" strokeWidth={1.5} opacity={0.85} />
            <rect x={24} y={2} width={w - 48} height={h - 44} rx={8} fill={`url(#st-${item.id})`} className={stroke} strokeWidth={2} />
            {[0, 1, 2].map((i) => <line key={i} x1={w / 2 - 40 + i * 4} x2={w / 2 + 40 - i * 4} y1={h - 26 + i * 8} y2={h - 26 + i * 8} className={stroke} strokeWidth={1.2} />)}
          </>}
        </svg>
      </div>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center">
        <span className="max-w-full truncate font-display text-base text-gold-700">{item.name}</span>
      </div>
      {editable && !drag.isDragging && (
        <div className="table-quick-actions absolute start-1/2 top-full z-30 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-line bg-paper p-1 shadow-lift" onPointerDown={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <button type="button" className="flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-semibold text-sage-700 hover:bg-sage-100" onClick={() => useSeating.getState().updateItem(item.id, { rotation: (rotation + 90) % 360 })} aria-label={`${t('seat.rotateBy')} — ${item.name}`}><ArrowClockwise size={15} />{t('seat.rotate')}</button>
          <button type="button" className="flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-terracotta-600 hover:bg-terracotta-100" onClick={onDelete} aria-label={`${t('common.delete')} — ${item.name}`}><Trash size={15} />{t('common.delete')}</button>
        </div>
      )}
    </div>
  );
}
