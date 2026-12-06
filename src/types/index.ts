export type Side = 'bride' | 'groom';
export type Tag = 'family' | 'friends' | 'vip' | 'elders';
export type RsvpStatus = 'confirmed' | 'pending' | 'declined';
export type EventKind = 'dholki' | 'mehndi' | 'baraat' | 'walima' | 'other'; // 'other' = any function outside the four classics (shandi, reception, Christian wedding...); the organizer names it
export type Role = 'owner' | 'co-organizer';
export type Language = 'en' | 'ur';

export interface Invite {
  eventId: string;
  status: RsvpStatus;
  adults: number;
  children: number;
}

export interface Guest {
  id: string;
  name: string;
  household?: string;
  phone?: string;
  side: Side;
  tags: Tag[];
  invites: Invite[];
  addedBy: string;
  createdAt: string; // ISO
  dietary?: string;
  needsStay?: boolean;
  sentAt?: string; // invitation link shared
  remindedAt?: string;
  respondedAt?: string; // guest submitted the RSVP form
  plusOne?: string; // guest asked to bring someone extra (free text, organizer decides)
}

export interface WeddingEvent {
  id: string;
  kind: EventKind;
  title: string;
  date: string; // ISO
  venue: string;
  capacity: number;
}

export interface Activity {
  id: string;
  actor: string;
  action:
    | 'added' | 'edited' | 'removed' | 'merged' | 'invited' | 'responded' | 'sent' | 'reminded'
    | 'seated' | 'unseated' | 'arranged' // seating
    | 'changed' | 'joined' | 'left' // team and settings
    | 'planned'; // budget, gifts, checklist, photos
  target: string;
  at: string; // ISO
}

export interface Person {
  name: string;
  role: Role;
}

export type CardTheme = 'sage' | 'blush' | 'ink';

export type Permission = 'invite' | 'seating' | 'delete' | 'settings';

export type TableShape = 'round' | 'long' | 'sofa' | 'chairs' | 'couple';

/** Decor placed on the hall floor that holds no guests. */
export type HallItemKind = 'stage-round' | 'stage-long' | 'stage-elevated';

/** One table in one function's hall plan. Each function has its own set of tables. */
export interface SeatTable {
  id: string;
  eventId: string;
  name: string;
  capacity: number;
  shape: TableShape;
  /** Clockwise turn in degrees (0 when missing, so older saved plans still load). */
  rotation?: number;
  /** Position on the hall floor, in floor units (see lib/seating.ts FLOOR). */
  x: number;
  y: number;
}

/** A stage or other decor item in one function's hall plan. It holds no guests and never affects seat counts. */
export interface HallItem { id: string; eventId: string; kind: HallItemKind; name: string; rotation?: number; x: number; y: number }
