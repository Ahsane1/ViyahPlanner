import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Clock, X, PencilSimple, Trash, WhatsappLogo, Phone, Link as LinkIcon } from '@phosphor-icons/react';
import { Drawer, DrawerContent, Button, Tag, ConfirmDialog, toast } from '@/components/ui';
import { useUi } from '@/stores/uiStore';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useSession } from '@/stores/sessionStore';
import { eventLabel, whatsappLink } from '@/lib/events';
import { linkFor } from '@/lib/invite';
import { cn } from '@/lib/utils';
import type { RsvpStatus } from '@/types';

const statusIcon = { confirmed: Check, pending: Clock, declined: X } as const;
const statusOn: Record<RsvpStatus, string> = { confirmed: 'bg-sage-600 text-white', pending: 'bg-gold-100 text-gold-700 ring-1 ring-gold-500/50', declined: 'bg-terracotta-600 text-white' };

/** View and quickly adjust a guest without leaving the list. Mounted once in the organizer layout. */
export function GuestProfileDrawer() {
  const { t } = useTranslation();
  const { selectedGuestId, openGuest, openGuestForm } = useUi();
  const guest = useGuests((s) => s.guests.find((g) => g.id === selectedGuestId));
  const { update, remove } = useGuests();
  const events = useEvents((s) => s.events);
  const can = useSession((s) => s.can);
  const [confirm, setConfirm] = useState(false);

  const setStatus = (eventId: string, status: RsvpStatus) => {
    if (!guest) return;
    update(guest.id, { invites: guest.invites.map((i) => (i.eventId === eventId ? { ...i, status } : i)) });
  };
  const wa = whatsappLink(guest?.phone);

  return (
    <>
      <Drawer open={!!guest} onOpenChange={(o) => !o && openGuest(null)}>
        {guest && (
          <DrawerContent title={guest.name} description={guest.household}>
            <div className="flex flex-wrap gap-1.5">
              <Tag>{t(`tags.${guest.side}`)}</Tag>
              {guest.tags.map((x) => <Tag key={x}>{t(`tags.${x}`)}</Tag>)}
            </div>

            {guest.phone && (
              <div className="mt-5 flex items-center justify-between gap-3 rounded-(--radius-card) bg-sage-100 px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-2" dir="ltr"><Phone size={16} />{guest.phone}</span>
                {wa && <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-sage-700 underline underline-offset-4"><WhatsappLogo size={16} />WhatsApp</a>}
              </div>
            )}

            <Button variant="ghost" size="sm" className="mt-3 -ms-3" onClick={async () => { await navigator.clipboard?.writeText(linkFor(guest)); toast.success(t('inv.copied')); }}><LinkIcon size={16} />{t('inv.copy')}</Button>

            <h3 className="eyebrow mt-5 !font-sans">{t('drawer.events')}</h3>
            <ul className="mt-2 divide-y divide-line">
              {guest.invites.map((i) => {
                const ev = events.find((e) => e.id === i.eventId);
                if (!ev) return null;
                return (
                  <li key={i.eventId} className="py-3.5">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-xl">{eventLabel(ev, t)}</span>
                      <span className="text-xs text-ink-soft">{i.adults} {t('drawer.adults', { count: i.adults })}, {i.children} {t('drawer.children', { count: i.children })}</span>
                    </div>
                    <div role="group" aria-label={eventLabel(ev, t)} className="mt-2 grid grid-cols-3 gap-1.5">
                      {(['confirmed', 'pending', 'declined'] as RsvpStatus[]).map((s) => {
                        const Ico = statusIcon[s];
                        return (
                          <button
                            key={s} aria-pressed={i.status === s} onClick={() => setStatus(i.eventId, s)}
                            className={cn('inline-flex h-9 items-center justify-center gap-1 rounded-(--radius-control) border border-line text-xs transition-colors', i.status === s ? statusOn[s] + ' border-transparent' : 'text-ink-soft hover:bg-sage-100')}
                          >
                            <Ico size={12} weight="bold" />{t(`status.${s}`)}
                          </button>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ul>

            {guest.dietary && <p className="mt-4 text-sm"><span className="font-medium">{t('rsvp.dietary')}:</span> {guest.dietary}</p>}
            {guest.plusOne && <p className="mt-2 rounded-(--radius-control) bg-gold-100 px-3 py-2 text-sm text-gold-700"><span className="font-medium">{t('drawer.plusOne')}:</span> {guest.plusOne}</p>}
            <p className="mt-6 text-xs text-ink-soft">{t('drawer.history', { name: guest.addedBy })}</p>

            <div className="mt-6 flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => openGuestForm(guest.id)}><PencilSimple size={16} />{t('common.edit')}</Button>
              <Button variant="danger" disabled={!can('delete')} title={can('delete') ? undefined : t('common.ownersOnly')} onClick={() => setConfirm(true)}><Trash size={16} />{t('guests.delete')}</Button>
            </div>
          </DrawerContent>
        )}
      </Drawer>
      {guest && (
        <ConfirmDialog
          open={confirm} onOpenChange={setConfirm}
          title={t('guests.deleteTitle', { name: guest.name })} description={t('guests.deleteBody')} confirmLabel={t('guests.delete')}
          onConfirm={() => { const copy = guest; remove(guest.id); openGuest(null); toast(t('guests.toastRemoved'), { duration: 8000, action: { label: t('common.undo'), onClick: () => useGuests.getState().add(copy) } }); }}
        />
      )}
    </>
  );
}
