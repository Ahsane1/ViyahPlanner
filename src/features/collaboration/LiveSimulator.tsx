import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useUi } from '@/stores/uiStore';
import { useGuests } from '@/stores/guestStore';
import { toast } from '@/components/ui';
import type { RsvpStatus } from '@/types';

/**
 * Demo only. There is no server, so when "simulate live activity" is on, a guest "replies" to a pending invitation
 * every 20 to 35 seconds. It goes through the same store action as a real reply, so the dashboard, seating
 * summary and activity log all update exactly as they would with real traffic. Switched on from Settings.
 */
export function LiveSimulator() {
  const { t } = useTranslation();
  const on = useUi((s) => s.simulateLive);

  useEffect(() => {
    if (!on) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (!document.hidden) {
        const { guests, respond } = useGuests.getState();
        const waiting = guests.filter((g) => g.invites.some((i) => i.status === 'pending'));
        const g = waiting[Math.floor(Math.random() * waiting.length)];
        if (g) {
          const coming = Math.random() < 0.8;
          const answer: RsvpStatus = coming ? 'confirmed' : 'declined';
          respond(g.id, { invites: g.invites.map((i) => (i.status === 'pending' ? { ...i, status: answer } : i)), dietary: g.dietary, needsStay: g.needsStay });
          toast(t(coming ? 'live.accepted' : 'live.declined', { name: g.name }));
        }
      }
      timer = setTimeout(tick, 20000 + Math.random() * 15000);
    };
    timer = setTimeout(tick, 12000);
    return () => clearTimeout(timer);
  }, [on, t]);

  return null;
}
