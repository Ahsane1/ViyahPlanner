import type { Icon } from '@phosphor-icons/react';
import { Sparkle, SquaresFour, MagnifyingGlass, CalendarBlank, UsersThree, EnvelopeSimple, DeviceMobile, Pulse, Table, Wallet, ListChecks, ShieldCheck, ForkKnife, QrCode, Images, Gear, CheckCircle } from '@phosphor-icons/react';

export type Chapter = 'start' | 'setup' | 'invite' | 'plan' | 'day' | 'after';
export type Placement = 'auto' | 'center';

export interface TourStep {
  id: string;
  /** Route to open. '@guest' resolves to a real invitation link at run time (see Tour.tsx). */
  to: string;
  /** CSS selector of the element to spotlight. Missing or hidden (e.g. the sidebar on a phone): the card is shown without a spotlight. */
  target?: string;
  placement?: Placement;
  chapter: Chapter;
  Icon: Icon;
  /** The step offers a "turn on live replies" button. */
  live?: boolean;
}

export const CHAPTERS: Chapter[] = ['start', 'setup', 'invite', 'plan', 'day', 'after'];

/**
 * Guided demo, in the order a first-time organizer would actually work:
 * set up functions and guests, invite, watch replies, plan seating and money, run the day, then wrap up.
 * Every id needs `tour.<id>.title|body|tip` in both locale files.
 */
export const STEPS: TourStep[] = [
  { id: 'welcome', to: '/app', placement: 'center', chapter: 'start', Icon: Sparkle },
  { id: 'nav', to: '/app', target: '[data-tour="nav"]', chapter: 'start', Icon: SquaresFour },
  { id: 'dash', to: '/app', target: '[data-tour="dash-rsvp"]', chapter: 'start', Icon: SquaresFour },
  { id: 'search', to: '/app', target: '[data-tour="search"]', chapter: 'start', Icon: MagnifyingGlass },
  { id: 'events', to: '/app/events', target: '[data-tour="event-list"]', chapter: 'setup', Icon: CalendarBlank },
  { id: 'guests', to: '/app/guests', target: '[data-tour="guest-add"]', chapter: 'setup', Icon: UsersThree },
  { id: 'invite', to: '/app/invitations', target: '[data-tour="inv-tabs"]', chapter: 'invite', Icon: EnvelopeSimple },
  { id: 'guest', to: '@guest', placement: 'center', chapter: 'invite', Icon: DeviceMobile },
  { id: 'live', to: '/app', target: '[data-tour="dash-activity"]', chapter: 'invite', Icon: Pulse, live: true },
  { id: 'seat', to: '/app/seating', target: '[data-tour="seat-actions"]', chapter: 'plan', Icon: Table },
  { id: 'budget', to: '/app/budget', target: '[data-tour="budget-tabs"]', chapter: 'plan', Icon: Wallet },
  { id: 'checklist', to: '/app/checklist', target: '[data-tour="check-form"]', chapter: 'plan', Icon: ListChecks },
  { id: 'team', to: '/app/team', target: '[data-tour="team-perms"]', chapter: 'plan', Icon: ShieldCheck },
  { id: 'vendor', to: '/app/vendor', target: '[data-tour="vendor-actions"]', chapter: 'day', Icon: ForkKnife },
  { id: 'door', to: '/checkin', target: '[data-tour="chk-count"]', chapter: 'day', Icon: QrCode },
  { id: 'photos', to: '/app/photos', target: '[data-tour="photo-drop"]', chapter: 'after', Icon: Images },
  { id: 'settings', to: '/app/settings', target: 'section[aria-labelledby="s-wedding"]', chapter: 'after', Icon: Gear },
  { id: 'done', to: '/app', placement: 'center', chapter: 'after', Icon: CheckCircle },
];
