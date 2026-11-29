import type { WeddingEvent } from '@/types';

export const seedEvents: WeddingEvent[] = [
  { id: 'ev-dholki', kind: 'dholki', title: 'Dholki', date: '2027-02-11T19:00:00+05:00', venue: 'Chaudhry Residence, Model Town, Lahore', capacity: 40 },
  { id: 'ev-mehndi', kind: 'mehndi', title: 'Mehndi', date: '2027-02-13T19:30:00+05:00', venue: 'Royal Palm Golf & Country Club, Canal Road, Lahore', capacity: 90 },
  { id: 'ev-baraat', kind: 'baraat', title: 'Baraat', date: '2027-02-14T20:00:00+05:00', venue: 'Avari Hotel Grand Ballroom, Mall Road, Lahore', capacity: 120 },
  { id: 'ev-walima', kind: 'walima', title: 'Walima', date: '2027-02-15T13:00:00+05:00', venue: 'Lahore Gymkhana, Jail Road, Lahore', capacity: 50 },
];
