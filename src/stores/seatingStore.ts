import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { HallItem, HallItemKind, SeatTable, TableShape } from '@/types';
import { seedAssignments, seedTables } from '@/data/seating';
import { autoSeat, SIZE, ITEM_SIZE, clampItemToFloor, findFreeSpot, clampToFloor, floorHeight, gridPositions, seatKey, type Assignments } from '@/lib/seating';
import { useActivity } from './activityStore';
import { useEvents } from './eventStore';
import { useGuests } from './guestStore';
import { useSession } from './sessionStore';

interface SeatingState {
  tables: SeatTable[];
  assignments: Assignments;
  items: HallItem[];
  generate: (eventId: string, count: number, seats: number, shape: TableShape, label: string) => void;
  addTable: (eventId: string, label: string, opts?: { shape?: TableShape; capacity?: number }) => string;
  updateTable: (id: string, patch: Partial<Pick<SeatTable, 'name' | 'capacity' | 'shape' | 'rotation'>>) => void;
  addItem: (eventId: string, kind: HallItemKind, name: string) => string;
  updateItem: (id: string, patch: Partial<Pick<HallItem, 'name' | 'rotation'>>) => void;
  moveItem: (id: string, x: number, y: number) => void;
  removeItem: (id: string) => void;
  moveTable: (id: string, x: number, y: number) => void;
  removeTable: (id: string) => void;
  assign: (eventId: string, guestId: string, tableId: string | null) => void;
  autoSeat: (eventId: string) => { seated: number; left: number };
  clearEvent: (eventId: string) => void;
  reset: () => void;
}

const actor = () => useSession.getState().user.name;
const log = (action: 'seated' | 'unseated' | 'arranged', target: string) => useActivity.getState().log(actor(), action, target);
const eventName = (id: string) => useEvents.getState().events.find((e) => e.id === id)?.title ?? '';
const guestName = (id: string) => useGuests.getState().guests.find((g) => g.id === id)?.name ?? '';

/** Per-function hall plans. Assignments are keyed by function and household, so one household can sit at different tables on different days. */
export const useSeating = create<SeatingState>()(
  persist(
    (set, get) => ({
      tables: seedTables,
      assignments: seedAssignments,
      items: [],

      generate: (eventId, count, seats, shape, label) => {
        const existing = get().tables.filter((t) => t.eventId === eventId).length;
        const made = gridPositions(count, shape, existing).map((p, i): SeatTable => ({
          id: `${eventId}-t${Date.now().toString(36)}${i}`, eventId, name: `${label} ${existing + i + 1}`, capacity: seats, shape, ...p,
        }));
        set((s) => ({ tables: [...s.tables, ...made] }));
        log('arranged', eventName(eventId));
      },

      addTable: (eventId, label, opts) => {
        const mine = get().tables.filter((t) => t.eventId === eventId);
        const last = mine[mine.length - 1];
        const shape = opts?.shape ?? last?.shape ?? 'round';
        const names = new Set(mine.map((t) => t.name));
        let number = 1; while (names.has(`${label} ${number}`)) number++;
        // Find a non-overlapping free grid slot, even after deleting or dragging a table.
        const candidates = gridPositions(mine.length * 3 + 20, shape);
        const pos = candidates.find((p) => mine.every((t) => p.x + SIZE[shape].w + 10 <= t.x || t.x + SIZE[t.shape].w + 10 <= p.x || p.y + SIZE[shape].h + 10 <= t.y || t.y + SIZE[t.shape].h + 10 <= p.y)) ?? { x: 32, y: floorHeight(mine) + 20 };
        const table: SeatTable = { id: `${eventId}-t${crypto.randomUUID()}`, eventId, name: `${label} ${number}`, capacity: opts?.capacity ?? last?.capacity ?? 10, shape, ...pos };
        set((s) => ({ tables: [...s.tables, table] }));
        log('arranged', eventName(eventId));
        return table.id;
      },

      updateTable: (id, patch) => set((s) => ({ tables: s.tables.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),

      addItem: (eventId, kind, name) => {
        const { tables, items } = get();
        const taken = [
          ...tables.filter((t) => t.eventId === eventId).map((t) => ({ x: t.x, y: t.y, ...SIZE[t.shape] })),
          ...items.filter((i) => i.eventId === eventId).map((i) => ({ x: i.x, y: i.y, ...ITEM_SIZE[i.kind] })),
        ];
        const item: HallItem = { id: `${eventId}-i${crypto.randomUUID()}`, eventId, kind, name, ...findFreeSpot(taken, ITEM_SIZE[kind].w, ITEM_SIZE[kind].h) };
        set((s) => ({ items: [...s.items, item] }));
        log('arranged', eventName(eventId));
        return item.id;
      },

      updateItem: (id, patch) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),

      moveItem: (id, x, y) =>
        set((s) => {
          const it = s.items.find((q) => q.id === id);
          if (!it) return s;
          const p = clampItemToFloor(x, y, it.kind, floorHeight(s.tables.filter((q) => q.eventId === it.eventId), s.items.filter((q) => q.eventId === it.eventId)) + 200);
          return { items: s.items.map((q) => (q.id === id ? { ...q, ...p } : q)) };
        }),

      removeItem: (id) => {
        const it = get().items.find((q) => q.id === id);
        if (!it) return;
        set((s) => ({ items: s.items.filter((q) => q.id !== id) }));
        log('arranged', eventName(it.eventId));
      },

      moveTable: (id, x, y) =>
        set((s) => {
          const t = s.tables.find((q) => q.id === id);
          if (!t) return s;
          const p = clampToFloor(x, y, t.shape, floorHeight(s.tables.filter((q) => q.eventId === t.eventId)) + 200);
          return { tables: s.tables.map((q) => (q.id === id ? { ...q, ...p } : q)) };
        }),

      removeTable: (id) => {
        const t = get().tables.find((q) => q.id === id);
        if (!t) return;
        set((s) => ({
          tables: s.tables.filter((q) => q.id !== id),
          assignments: Object.fromEntries(Object.entries(s.assignments).filter(([, tid]) => tid !== id)),
        }));
        log('arranged', eventName(t.eventId));
      },

      assign: (eventId, guestId, tableId) => {
        const key = seatKey(eventId, guestId);
        const before = get().tables.find((t) => t.id === get().assignments[key]);
        set((s) => {
          const next = { ...s.assignments };
          if (tableId) next[key] = tableId; else delete next[key];
          return { assignments: next };
        });
        const table = get().tables.find((t) => t.id === tableId);
        if (table) log('seated', `${guestName(guestId)} (${table.name})`);
        else if (before) log('unseated', `${guestName(guestId)} (${before.name})`);
      },

      autoSeat: (eventId) => {
        const { tables, assignments } = get();
        const { pairs, left } = autoSeat(eventId, tables.filter((t) => t.eventId === eventId), useGuests.getState().guests, assignments);
        if (pairs.length) {
          set((s) => ({ assignments: { ...s.assignments, ...Object.fromEntries(pairs.map(([g, t]) => [seatKey(eventId, g), t])) } }));
          log('arranged', eventName(eventId));
        }
        return { seated: pairs.length, left: left.length };
      },

      clearEvent: (eventId) => {
        set((s) => ({ assignments: Object.fromEntries(Object.entries(s.assignments).filter(([k]) => !k.startsWith(`${eventId}:`))) }));
        log('arranged', eventName(eventId));
      },

      reset: () => set({ tables: seedTables, assignments: seedAssignments, items: [] }),
    }),
    { name: 'viyah-seating' },
  ),
);
