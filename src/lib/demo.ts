import { useGuests } from '@/stores/guestStore';
import { tokenFor } from './invite';

/** A guest who has not replied yet, so the envelope and RSVP flow can be shown from the start. */
export function demoGuestPath() {
  const { guests } = useGuests.getState();
  const g = guests.find((x) => !x.respondedAt) ?? guests[0];
  return g ? `/rsvp/${tokenFor(g)}` : '/app';
}
