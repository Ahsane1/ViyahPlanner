export interface TourStep { id: string; to: string }

/** Guided demo. The guest step resolves to a real invitation link at run time (see Tour.tsx). */
export const STEPS: TourStep[] = [
  { id: 'dash', to: '/app' },
  { id: 'guests', to: '/app/guests' },
  { id: 'invite', to: '/app/invitations' },
  { id: 'guest', to: '@guest' },
  { id: 'seat', to: '/app/seating' },
  { id: 'door', to: '/checkin' },
  { id: 'vendor', to: '/app/vendor' },
  { id: 'budget', to: '/app/budget' },
];
