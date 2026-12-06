import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Permission, Person, Role } from '@/types';
import { defaultCoPermissions } from '@/lib/permissions';

export const seedPeople: Person[] = [
  { name: 'Farah Chaudhry', role: 'owner' },
  { name: 'Hamza Chaudhry', role: 'co-organizer' },
  { name: 'Sana Malik', role: 'co-organizer' },
  { name: 'Bilal Siddiqui', role: 'co-organizer' },
];

interface SessionState {
  people: Person[];
  user: Person;
  /** What co-organizers may do. The owner can always do everything. */
  coPermissions: Record<Permission, boolean>;
  switchUser: (name: string) => void;
  can: (permission: Permission) => boolean;
  isOwner: () => boolean;
  setCoPermission: (p: Permission, on: boolean) => void;
  addMember: (name: string) => void;
  removeMember: (name: string) => void;
  reset: () => void;
}

/**
 * Fake auth: lets the demo switch between owner and co-organizers to show restricted actions.
 * Permission changes and member changes are logged by the Team page, not here, so the store stays free of cycles.
 */
export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      people: seedPeople,
      user: seedPeople[0],
      coPermissions: defaultCoPermissions(),
      switchUser: (name) => set((s) => ({ user: s.people.find((p) => p.name === name) ?? s.people[0] })),
      can: (p) => {
        const { user, coPermissions } = get();
        return user.role === 'owner' || coPermissions[p];
      },
      isOwner: () => get().user.role === 'owner',
      setCoPermission: (p, on) => set((s) => ({ coPermissions: { ...s.coPermissions, [p]: on } })),
      addMember: (name) => set((s) => ({ people: [...s.people, { name: name.trim(), role: 'co-organizer' as Role }] })),
      removeMember: (name) => set((s) => ({
        people: s.people.filter((p) => p.name !== name || p.role === 'owner'),
        user: s.user.name === name ? s.people[0] : s.user,
      })),
      reset: () => set({ people: seedPeople, user: seedPeople[0], coPermissions: defaultCoPermissions() }),
    }),
    {
      name: 'viyah-session',
      version: 2,
      // v1 stored only { user }; keep it but add the new fields.
      migrate: (persisted) => ({ ...(persisted as object), people: seedPeople, coPermissions: defaultCoPermissions() }) as SessionState,
    },
  ),
);

/** Role label key, shared by the layout, search and Team page. */
export const roleKey = (r: Role) => (r === 'owner' ? 'common.owner' : 'common.coOrganizer');
