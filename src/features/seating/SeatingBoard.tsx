import { useState } from 'react';
import {
  DndContext, DragOverlay, KeyboardCode, KeyboardSensor, MouseSensor, TouchSensor, pointerWithin, rectIntersection, useSensor, useSensors,
  type CollisionDetection, type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';
import { UsersThree } from '@phosphor-icons/react';
import { TableNode } from './TableNode';
import { GuestTray } from './GuestTray';
import { FLOOR, floorHeight, type Party, type TableLoad } from '@/lib/seating';
import { useSeating } from '@/stores/seatingStore';

/** Pointer position first (feels right with a mouse or finger), then rectangle overlap (needed for keyboard dragging). */
const collide: CollisionDetection = (args) => {
  const hit = pointerWithin(args);
  return hit.length ? hit : rectIntersection(args);
};

interface Props {
  loads: Map<string, TableLoad>;
  unseated: Party[];
  editable: boolean;
  openId: string | null;
  onOpen: (id: string) => void;
  onSeat: (guestId: string, tableId: string | null) => void;
}

/** Hall floor plus the guest tray, sharing one drag-and-drop context. Dragging has a no-drag equivalent for every action. */
export function SeatingBoard({ loads, unseated, editable, openId, onOpen, onSeat }: Props) {
  const { t } = useTranslation();
  const moveTable = useSeating((s) => s.moveTable);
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
      if (l) moveTable(l.table.id, l.table.x + e.delta.x, l.table.y + e.delta.y);
    } else if (d?.type === 'party' && e.over?.data.current?.type === 'table') {
      onSeat(d.guestId, e.over.data.current.tableId);
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={collide} onDragStart={onStart} onDragEnd={onEnd} onDragCancel={() => setDragging(null)}>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <p className="mb-2 text-xs text-ink-soft lg:hidden">{t('seat.scrollHint')}</p>
          <div className="overflow-x-auto rounded-(--radius-card) border border-line bg-paper/70">
            {/* The floor is a drawing, so it keeps left-to-right coordinates in Urdu as well. */}
            <div
              dir="ltr" className="relative"
              style={{ width: FLOOR.w, height: floorHeight(tables), backgroundImage: 'radial-gradient(color-mix(in srgb, var(--color-sage-300) 60%, transparent) 1px, transparent 1px)', backgroundSize: '32px 32px' }}
            >
              <div style={{ left: FLOOR.w / 2 - 192 }} className="absolute top-5 flex h-11 w-96 items-center justify-center rounded-b-3xl border border-gold-500/70 bg-gold-100/70 font-display text-lg text-gold-700">
                {t('seat.stage')}
              </div>
              {list.map((l) => <TableNode key={l.table.id} load={l} editable={editable} selected={openId === l.table.id} onOpen={() => onOpen(l.table.id)} />)}
            </div>
          </div>
          {editable && <p className="mt-2 text-xs text-ink-soft">{t('seat.dragHint')}</p>}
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
