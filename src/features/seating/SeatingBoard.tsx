import { useEffect, useRef, useState } from 'react';
import {
  DndContext, DragOverlay, KeyboardCode, KeyboardSensor, MouseSensor, TouchSensor, pointerWithin, rectIntersection, useSensor, useSensors,
  type CollisionDetection, type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';
import { UsersThree, Minus, Plus, ArrowsOutLineHorizontal, MagnifyingGlassPlus } from '@phosphor-icons/react';
import { TableNode } from './TableNode';
import { HallItemNode } from './HallItemNode';
import { GuestTray } from './GuestTray';
import { FLOOR, floorHeight, type Party, type TableLoad } from '@/lib/seating';
import { useSeating } from '@/stores/seatingStore';
import type { HallItem } from '@/types';

const ZMIN = 0.5, ZMAX = 1.6;
const clampZoom = (z: number) => Math.round(Math.min(ZMAX, Math.max(ZMIN, z)) * 100) / 100;

/** Pointer position first (feels right with a mouse or finger), then rectangle overlap (needed for keyboard dragging). */
const collide: CollisionDetection = (args) => {
  const hit = pointerWithin(args);
  return hit.length ? hit : rectIntersection(args);
};

interface Props {
  loads: Map<string, TableLoad>;
  unseated: Party[];
  items: HallItem[];
  editable: boolean;
  openId: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onSeat: (guestId: string, tableId: string | null) => void;
}

/** Hall floor plus the guest tray, sharing one drag-and-drop context. Dragging has a no-drag equivalent for every action. */
export function SeatingBoard({ loads, unseated, items, editable, openId, onOpen, onDelete, onDeleteItem, onSeat }: Props) {
  const { t } = useTranslation();
  const moveTable = useSeating((s) => s.moveTable);
  const moveItem = useSeating((s) => s.moveItem);
  const [zoom, setZoom] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const fit = () => { const el = scroller.current; if (el) setZoom(clampZoom(Math.floor((el.clientWidth / FLOOR.w) * 10) / 10)); };
  // Ctrl or Cmd plus the wheel zooms the hall, like a map. Plain scrolling is left alone.
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const on = (e: WheelEvent) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); setZoom((z) => clampZoom(z + (e.deltaY < 0 ? 0.1 : -0.1))); };
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, []);
  const [dragging, setDragging] = useState<{ name: string; heads: number } | null>(null);
  const list = [...loads.values()];
  const tables = list.map((l) => l.table);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    // Space picks a table or guest up and drops it; Enter stays free to open a table.
    useSensor(KeyboardSensor, { keyboardCodes: { start: [KeyboardCode.Space], cancel: [KeyboardCode.Esc], end: [KeyboardCode.Space, KeyboardCode.Enter] } }),
  );

  const onStart = (e: DragStartEvent) => {
    const d = e.active.data.current;
    if (d?.type === 'party') {
      const p = unseated.find((x) => x.guest.id === d.guestId);
      setDragging(p ? { name: p.guest.name, heads: p.heads } : null);
    }
  };

  const onEnd = (e: DragEndEvent) => {
    setDragging(null);
    const d = e.active.data.current;
    if (d?.type === 'move') {
      const l = loads.get(d.tableId);
      // The drag delta is in screen pixels; the floor is drawn scaled, so convert back to floor units.
      if (l) moveTable(l.table.id, l.table.x + e.delta.x / zoom, l.table.y + e.delta.y / zoom);
    } else if (d?.type === 'move-item') {
      const it = items.find((x) => x.id === d.itemId);
      if (it) moveItem(it.id, it.x + e.delta.x / zoom, it.y + e.delta.y / zoom);
    } else if (d?.type === 'party' && e.over?.data.current?.type === 'table') {
      onSeat(d.guestId, e.over.data.current.tableId);
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={collide} onDragStart={onStart} onDragEnd={onEnd} onDragCancel={() => setDragging(null)}>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <p className="mb-2 text-xs text-ink-soft lg:hidden">{t('seat.scrollHint')}</p>
          <div role="group" aria-label={t('seat.zoom')} className="mb-2 flex flex-wrap items-center gap-2 rounded-full border border-line bg-paper px-2 py-1.5 shadow-soft print:hidden">
            <MagnifyingGlassPlus size={18} className="ms-1 text-gold-700" aria-hidden />
            <span className="text-xs font-semibold text-ink-soft">{t('seat.zoom')}</span>
            <button type="button" onClick={() => setZoom((z) => clampZoom(z - 0.1))} disabled={zoom <= ZMIN} aria-label={t('seat.zoomOut')} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:bg-sage-100 disabled:opacity-40"><Minus size={14} weight="bold" /></button>
            <input type="range" min={ZMIN * 100} max={ZMAX * 100} step={10} value={Math.round(zoom * 100)} onChange={(e) => setZoom(clampZoom(Number(e.target.value) / 100))} aria-label={t('seat.zoom')} aria-valuetext={`${Math.round(zoom * 100)}%`} className="h-1.5 w-28 flex-1 accent-sage-600 sm:w-40 sm:flex-none" />
            <button type="button" onClick={() => setZoom((z) => clampZoom(z + 0.1))} disabled={zoom >= ZMAX} aria-label={t('seat.zoomIn')} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:bg-sage-100 disabled:opacity-40"><Plus size={14} weight="bold" /></button>
            <output className="w-11 text-center text-sm font-semibold tabular-nums" dir="ltr">{Math.round(zoom * 100)}%</output>
            <button type="button" onClick={fit} className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold text-sage-700 hover:bg-sage-100"><ArrowsOutLineHorizontal size={14} />{t('seat.zoomFit')}</button>
            <button type="button" onClick={() => setZoom(1)} className="inline-flex h-8 items-center rounded-full px-3 text-xs font-semibold text-sage-700 hover:bg-sage-100">100%</button>
          </div>
          <div ref={scroller} className="hall-floor overflow-auto rounded-(--radius-card) border border-gold-500/40 bg-paper/70 shadow-soft">
            {/* The floor is a drawing, so it keeps left-to-right coordinates in Urdu as well. Zoom scales it; the box takes the scaled size so scrollbars stay honest. */}
            <div dir="ltr" className="relative" style={{ width: FLOOR.w * zoom, height: floorHeight(tables, items) * zoom }}>
            <div
              className="absolute"
              style={{ left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${zoom})`, width: FLOOR.w, height: floorHeight(tables, items), backgroundImage: 'radial-gradient(color-mix(in srgb, var(--color-sage-300) 60%, transparent) 1px, transparent 1px)', backgroundSize: '32px 32px' }}
            >
              <div style={{ left: FLOOR.w / 2 - 192 }} className="absolute top-5 flex h-11 w-96 items-center justify-center rounded-b-3xl border border-gold-500/70 bg-gold-100/70 font-display text-lg text-gold-700">
                {t('seat.stage')}
              </div>
              {items.map((it) => <HallItemNode key={it.id} item={it} editable={editable} zoom={zoom} onDelete={() => onDeleteItem(it.id)} />)}
              {list.map((l) => <TableNode key={l.table.id} load={l} editable={editable} selected={openId === l.table.id} zoom={zoom} onOpen={() => onOpen(l.table.id)} onDelete={() => onDelete(l.table.id)} />)}
            </div>
            </div>
          </div>
          {editable && <p className="mt-2 text-xs text-ink-soft">{t('seat.dragHint')} · {t('upgrade.tableHint')} · {t('seat.zoomHint')}</p>}
        </div>

        <GuestTray parties={unseated} loads={list} editable={editable} onPick={onSeat} />
      </div>

      <DragOverlay dropAnimation={null}>
        {dragging && (
          <div className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-ivory shadow-lift">
            <UsersThree size={16} />{dragging.name}<span className="tabular-nums text-ivory/70">{dragging.heads}</span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
