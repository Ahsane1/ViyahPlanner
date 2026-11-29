import type { Permission } from '@/types';
import { Envelope, Table, Trash, CalendarBlank } from '@phosphor-icons/react';

/**
 * The permissions an owner can switch on or off for co-organizers.
 * Adding and editing guests is deliberately not here: every organizer can do it (see Team page).
 */
export const PERMISSIONS: { key: Permission; Icon: typeof Table; coDefault: boolean }[] = [
  { key: 'invite', Icon: Envelope, coDefault: true },
  { key: 'seating', Icon: Table, coDefault: true },
  { key: 'delete', Icon: Trash, coDefault: false },
  { key: 'settings', Icon: CalendarBlank, coDefault: false },
];

export const defaultCoPermissions = (): Record<Permission, boolean> =>
  Object.fromEntries(PERMISSIONS.map((p) => [p.key, p.coDefault])) as Record<Permission, boolean>;
