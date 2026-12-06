import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { Check, X, MapPin, Clock, CalendarPlus, ArrowSquareOut, LinkBreak, Camera } from '@phosphor-icons/react';
import { Button, RsvpBadge, Stepper, inputCls } from '@/components/ui';
import { EnvelopeReveal } from '@/components/shared/EnvelopeReveal';
import { InvitationCard } from '@/components/shared/InvitationCard';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useUi } from '@/stores/uiStore';
import { downloadIcs, findByToken, tokenFor } from '@/lib/invite';
import { eventLabel } from '@/lib/events';
import { formatDate } from '@/lib/format';
import { heads } from '@/lib/stats';
import { cn } from '@/lib/utils';
import type { Guest, Invite, RsvpStatus } from '@/types';

function NotFoundLink() {
  const { t } = useTranslation();
  return (
    <div className="py-16 text-center">
      <LinkBreak size={40} weight="light" className="mx-auto text-ink-soft" />
      <h1 className="mt-4 text-4xl">{t('rsvp.notFoundTitle')}</h1>
      <p className="mt-2 text-ink-soft">{t('rsvp.notFoundBody')}</p>
    </div>
  );
}

export default function Rsvp() {
  const { token } = useParams();
  const guest = useGuests((s) => findByToken(token, s.guests));
  if (!guest) return <NotFoundLink />;
  return <RsvpFlow key={guest.id} guest={guest} />;
}

function RsvpFlow({ guest }: { guest: Guest }) {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const respond = useGuests((s) => s.respond);
  const events = useEvents((s) => s.events);
  // Only the functions this household is invited to; every other event stays hidden from the guest.
  const mine = events.filter((e) => guest.invites.some((i) => i.eventId === e.id)).sort((a, b) => a.date.localeCompare(b.date));

  const [done, setDone] = useState(!!guest.respondedAt);
  // Neutral start: until the guest has replied, nothing is pre-selected. Counts stay as the family entered them.
  const [draft, setDraft] = useState<Invite[]>(() => (guest.respondedAt ? guest.invites : guest.invites.map((i) => ({ ...i, status: 'pending' as RsvpStatus }))));
  const [dietary, setDietary] = useState(guest.dietary ?? '');
  const [needsStay, setNeedsStay] = useState(!!guest.needsStay);
  const [plusOne, setPlusOne] = useState(guest.plusOne ?? '');
  const [showErr, setShowErr] = useState(false);

  const patch = (eventId: string, p: Partial<Invite>) => setDraft((d) => d.map((i) => (i.eventId === eventId ? { ...i, ...p } : i)));
  const unanswered = draft.filter((i) => i.status === 'pending');

  const submit = () => {
    if (unanswered.length) return setShowErr(true);
    // Replies only touch the functions shown above; the store write updates dashboard and check-in numbers.
    respond(guest.id, { invites: draft, dietary: dietary.trim() || undefined, needsStay, plusOne: plusOne.trim() || undefined });
    setDone(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmed = mine.filter((e) => guest.invites.find((i) => i.eventId === e.id)?.status === 'confirmed');

  return (
    <EnvelopeReveal startOpen={!!guest.respondedAt}>
      <div className="space-y-8">
        <InvitationCard guestName={guest.name} />

        {done ? (
          <section aria-live="polite" className="space-y-6">
            <div>
              <h1 className="text-4xl">{t('rsvp.thanks', { name: guest.name.split(' ')[0] })}</h1>
              <p className="mt-1 text-ink-soft">{t('rsvp.thanksBody')}</p>
            </div>
            <div>
              <p className="eyebrow !font-sans">{t('rsvp.yourReply')}</p>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {mine.map((e) => {
                  const i = guest.invites.find((x) => x.eventId === e.id)!;
                  return (
                    <li key={e.id} className="flex items-center justify-between gap-3 py-3.5">
                      <span><span className="font-display text-2xl">{eventLabel(e, t)}</span>{i.status === 'confirmed' && <span className="ms-2 text-sm text-ink-soft">{t('rsvp.people', { count: heads(i) })}</span>}</span>
                      <RsvpBadge status={i.status} />
                    </li>
                  );
                })}
              </ul>
            </div>
            {confirmed.length > 0 && (
              <div className="rounded-(--radius-card) border border-line bg-paper p-6 text-center shadow-soft">
                <p className="font-display text-2xl">{t('rsvp.qrTitle')}</p>
                <div className="mx-auto mt-4 w-fit"><QRCodeSVG value={tokenFor(guest)} size={176} marginSize={0} fgColor="#343C35" /></div>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Button variant="secondary" size="lg" onClick={() => downloadIcs(confirmed)}><CalendarPlus size={20} />{t('rsvp.calendar')}</Button>
                  <Link to={`/rsvp/${tokenFor(guest)}/photos`} className="inline-flex h-12 items-center gap-2 rounded-(--radius-control) border border-ink/25 px-6 text-base font-medium hover:border-ink hover:bg-paper"><Camera size={20} />{t('photos.guestLink')}</Link>
                </div>
              </div>
            )}
            <Button variant="ghost" size="lg" onClick={() => setDone(false)}>{t('rsvp.change')}</Button>
          </section>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate className="space-y-6">
            <h1 className="text-4xl">{t('rsvp.invitedTo')}</h1>
            {mine.map((e) => {
              const i = draft.find((x) => x.eventId === e.id)!;
              const status: RsvpStatus = i.status;
              const missing = showErr && status === 'pending';
              return (
                <fieldset key={e.id} className={cn('rounded-(--radius-card) border bg-paper p-5 shadow-soft', missing ? 'border-terracotta-600' : 'border-line')}>
                  <legend className="sr-only">{eventLabel(e, t)}</legend>
                  <h2 className="font-display text-3xl">{eventLabel(e, t)}</h2>
                  <p className="mt-1.5 flex items-center gap-2 text-base text-ink-soft"><Clock size={18} />{formatDate(e.date, lang, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}</p>
                  <p className="mt-1 flex items-start gap-2 text-base text-ink-soft"><MapPin size={18} className="mt-1 shrink-0" />
                    <span>{e.venue} <a className="inline-flex items-center gap-1 text-sage-700 underline underline-offset-4" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.venue)}`} target="_blank" rel="noreferrer">{t('rsvp.directions')}<ArrowSquareOut size={14} /></a></span>
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <Button type="button" size="xl" variant={status === 'confirmed' ? 'primary' : 'secondary'} aria-pressed={status === 'confirmed'} onClick={() => patch(e.id, { status: 'confirmed' })}><Check size={22} weight="bold" />{t('rsvp.yes')}</Button>
                    <Button type="button" size="xl" variant={status === 'declined' ? 'danger' : 'secondary'} aria-pressed={status === 'declined'} onClick={() => patch(e.id, { status: 'declined' })}><X size={22} weight="bold" />{t('rsvp.no')}</Button>
                  </div>
                  {missing && <p role="alert" className="mt-3 text-sm font-medium text-terracotta-600">{t('rsvp.unanswered')}</p>}
                  {status === 'confirmed' && (
                    <div className="mt-5 rounded-(--radius-control) bg-sage-100 p-4">
                      <p className="font-medium">{t('rsvp.who')}</p>
                      <p className="text-sm text-ink-soft">{t('rsvp.whoHint')}</p>
                      <div className="mt-3 flex flex-wrap gap-x-10 gap-y-3">
                        <label className="flex items-center gap-3 text-base">{t('form.adults')}<Stepper label={t('form.adults')} min={1} max={20} value={i.adults} onChange={(n) => patch(e.id, { adults: n })} /></label>
                        <label className="flex items-center gap-3 text-base">{t('form.children')}<Stepper label={t('form.children')} max={20} value={i.children} onChange={(n) => patch(e.id, { children: n })} /></label>
                      </div>
                    </div>
                  )}
                </fieldset>
              );
            })}

            <div className="space-y-4">
              <div>
                <label htmlFor="diet" className="mb-1.5 block font-medium">{t('rsvp.dietary')}</label>
                <textarea id="diet" rows={2} value={dietary} onChange={(e) => setDietary(e.target.value)} placeholder={t('rsvp.dietaryPh')} className={cn(inputCls, 'h-auto py-3 text-base')} />
              </div>
              <div>
                <label htmlFor="plus" className="mb-1.5 block font-medium">{t('rsvp.plusOne')}</label>
                <p className="mb-1.5 text-sm text-ink-soft">{t('rsvp.plusOneHint')}</p>
                <input id="plus" value={plusOne} onChange={(e) => setPlusOne(e.target.value)} placeholder={t('rsvp.plusOnePh')} className={cn(inputCls, 'h-12 text-base')} />
              </div>
              <label className="flex cursor-pointer items-start gap-3 text-base">
                <input type="checkbox" checked={needsStay} onChange={(e) => setNeedsStay(e.target.checked)} className="mt-1.5 h-5 w-5 accent-[var(--color-sage-600)]" />
                {t('rsvp.stay')}
              </label>
            </div>

            {showErr && unanswered.length > 0 && <p role="alert" className="font-medium text-terracotta-600">{t('rsvp.needAnswer')}</p>}
            <Button type="submit" size="xl" className="w-full">{t('rsvp.send')}</Button>
          </form>
        )}
        <p className="pb-4 text-center text-xs text-ink-soft"><Link to="/" className="underline underline-offset-4">{t('brand')}</Link></p>
      </div>
    </EnvelopeReveal>
  );
}
