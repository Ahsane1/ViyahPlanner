import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UsersThree } from '@phosphor-icons/react';
import { Button, RsvpBadge, Tag, Dialog, DialogContent, DialogTrigger, Drawer, DrawerContent, DrawerTrigger, ConfirmDialog, Skeleton, EmptyState, toast } from '@/components/ui';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { findAllDuplicatePairs } from '@/lib/duplicates';

const swatches = [
  ['ivory', '#F7F6F0'], ['paper', '#FFFFFF'], ['ink', '#343C35'], ['sage-300', '#A9B9A0'], ['sage-500', '#71856D'],
  ['sage-600', '#5E7259'], ['rose-400', '#D89A9E'], ['blush-200', '#F4C9B9'], ['gold-500', '#B08D57'], ['gold-700', '#8A6D3B'], ['terracotta-600', '#B5564E'],
];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-t border-line py-10">
    <h2 className="mb-5 text-3xl">{title}</h2>
    {children}
  </section>
);

export default function Styleguide() {
  const { t } = useTranslation();
  const guests = useGuests((s) => s.guests);
  const events = useEvents((s) => s.events);
  const [confirm, setConfirm] = useState(false);

  const headcount = (eventId: string) =>
    guests.flatMap((g) => g.invites).filter((i) => i.eventId === eventId && i.status !== 'declined').reduce((n, i) => n + i.adults + i.children, 0);

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex items-end justify-between">
        <div>
          <p className="eyebrow">Phase 0</p>
          <h1 className="text-5xl">Design system</h1>
        </div>
        <LanguageSwitcher />
      </div>

      <Section title="Colour">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {swatches.map(([name, hex]) => (
            <div key={name}>
              <div className="h-16 rounded-(--radius-card) border border-line" style={{ background: hex }} />
              <p className="mt-1.5 text-sm">{name}</p>
              <p className="text-xs text-ink-soft">{hex}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type">
        <p className="eyebrow">Eyebrow label</p>
        <h1 className="text-6xl">Cormorant Display</h1>
        <p className="mt-3 max-w-prose">Manrope body text for dense organizer screens. The quick brown fox, 0123456789.</p>
        <p className="mt-3 text-2xl" lang="ur" dir="rtl">ہر مہمان اور ہر تقریب کے لیے ایک مشترکہ جگہ</p>
      </Section>

      <Section title="Buttons and badges">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button>
          <Button variant="gold">Gold</Button><Button variant="danger">Danger</Button><Button size="xl">Guest size</Button>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <RsvpBadge status="confirmed" /><RsvpBadge status="pending" /><RsvpBadge status="declined" />
          <Tag>{t('tags.vip')}</Tag><Tag>{t('tags.elders')}</Tag>
        </div>
      </Section>

      <Section title="Overlays and feedback">
        <div className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary">Dialog</Button></DialogTrigger>
            <DialogContent title="Add a guest" description="Dialogs trap focus and close on Escape.">
              <p className="text-sm text-ink-soft">Form content goes here.</p>
            </DialogContent>
          </Dialog>
          <Drawer>
            <DrawerTrigger asChild><Button variant="secondary">Drawer</Button></DrawerTrigger>
            <DrawerContent title={guests[0].name} description={guests[0].household}>
              <div className="space-y-2">{guests[0].invites.map((i) => <div key={i.eventId} className="flex justify-between text-sm"><span>{i.eventId.replace('ev-', '')}</span><RsvpBadge status={i.status} /></div>)}</div>
            </DrawerContent>
          </Drawer>
          <Button variant="secondary" onClick={() => setConfirm(true)}>Confirm delete</Button>
          <Button variant="secondary" onClick={() => toast.success(t('toast.saved'))}>Toast</Button>
        </div>
        <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="Remove this guest?" description="This cannot be undone." onConfirm={() => toast(t('toast.saved'))} />
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="space-y-2"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /></div>
          <EmptyState icon={UsersThree} title={t('empty.guestsTitle')} description={t('empty.guestsBody')} action={<Button>{t('empty.add')}</Button>} />
        </div>
      </Section>

      <Section title="Seed data check">
        <p className="text-sm text-ink-soft">{guests.length} guests, {findAllDuplicatePairs(guests).length} duplicate pairs detected.</p>
        <ul className="mt-3 divide-y divide-line rounded-(--radius-card) border border-line bg-paper text-sm">
          {events.map((e) => {
            const n = headcount(e.id);
            return (
              <li key={e.id} className="flex items-center justify-between px-4 py-3">
                <span>{t(`events.${e.kind}`)}</span>
                <span className={n > e.capacity ? 'font-semibold text-terracotta-600' : ''}>{n} / {e.capacity}{n > e.capacity && ' over capacity'}</span>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
