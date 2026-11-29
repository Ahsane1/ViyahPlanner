import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useActivity } from '@/stores/activityStore';
import { useCheckin } from '@/stores/checkinStore';
import { useSeating } from '@/stores/seatingStore';
import { useSession } from '@/stores/sessionStore';
import { useWedding, weddingDefaults } from '@/stores/weddingStore';
import { useBudget } from '@/stores/budgetStore';
import { useChecklist } from '@/stores/checklistStore';
import { usePhotos } from '@/stores/photoStore';
import { seedEvents } from '@/data/events';
import { seedActivity } from '@/data/activity';

/** Puts every store back to its seed data. Language and text size are left alone: they are preferences, not wedding data. */
export function resetDemo() {
  useGuests.getState().reset();
  useEvents.setState({ events: seedEvents, activeEventId: 'all' });
  useActivity.setState({ items: seedActivity });
  useCheckin.getState().clearAll();
  useSeating.getState().reset();
  useSession.getState().reset();
  useWedding.setState(weddingDefaults);
  useBudget.getState().reset();
  useChecklist.getState().reset();
  usePhotos.getState().reset();
}
