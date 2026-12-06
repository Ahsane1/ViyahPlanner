import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { WarningCircle } from '@phosphor-icons/react';
import { Dialog, DialogContent, Button, Field, ChoiceChip, inputCls, Stepper, toast } from '@/components/ui';
import { useUi } from '@/stores/uiStore';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useSession } from '@/stores/sessionStore';
import { findDuplicates } from '@/lib/duplicates';
import { eventLabel } from '@/lib/events';
import { cn } from '@/lib/utils';
import { COUNTRIES, DEFAULT_COUNTRY, cleanNational, countryName, countryOf, formatStored, parseStored } from '@/lib/phone';

import type { Guest, Tag } from '@/types';

const TAGS: Tag[] = ['family', 'friends', 'vip', 'elders'];

export function GuestFormDialog() {
  const { t } = useTranslation();
  const { guestForm, closeGuestForm } = useUi();
  const editing = useGuests((s) => s.guests.find((g) => g.id === guestForm.guestId));
  return (
    <Dialog open={guestForm.open} onOpenChange={(o) => !o && closeGuestForm()}>
      <DialogContent title={editing ? t('form.editTitle') : t('form.addTitle')} className="max-h-[92dvh] w-[min(94vw,36rem)] overflow-y-auto">
        <Body existing={editing} onDone={closeGuestForm} />
      </DialogContent>
    </Dialog>
  );
}

function Body({ existing, onDone }: { existing?: Guest; onDone: () => void }) {
  const { t } = useTranslation();
  const { guests, add, update, absorb } = useGuests();
  const events = useEvents((s) => s.events);
  const actor = useSession((s) => s.user.name);
  const [dupe, setDupe] = useState<{ guest: Guest; matches: Guest[] } | null>(null);

  const schema = useMemo(() => z.object({
    name: z.string().trim().min(2, t('form.nameError')),
    household: z.string().trim().optional(),
    country: z.string(),
    phone: z.string().min(1, t('form.phoneRequired')).regex(/^\d+$/, t('form.phoneDigits')),
    side: z.enum(['bride', 'groom']),
    tags: z.array(z.enum(['family', 'friends', 'vip', 'elders'])),
    events: z.array(z.string()).min(1, t('form.eventsError')),
    adults: z.number().min(1, t('form.adultsError')).max(30),
    children: z.number().min(0).max(30),
  }).superRefine((x, ctx) => {
    const len = countryOf(x.country).len;
    if (x.phone && /^\d+$/.test(x.phone) && x.phone.length !== len) ctx.addIssue({ code: 'custom', path: ['phone'], message: t('form.phoneLength', { n: len }) });
  }), [t]);
  type V = z.infer<typeof schema>;

  const first = existing?.invites[0];
  const startPhone = parseStored(existing?.phone);
  const lang = useUi((s) => s.language);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<V>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: existing?.name ?? '', household: existing?.household ?? '', country: startPhone.country, phone: startPhone.national,
      side: existing?.side ?? 'bride', tags: existing?.tags ?? [], events: existing?.invites.map((i) => i.eventId) ?? [],
      adults: first?.adults ?? 1, children: first?.children ?? 0,
    },
  });
  const v = watch();
  const flip = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  const toggleTag = (x: Tag) => setValue('tags', flip(v.tags as Tag[], x), { shouldValidate: true });
  const toggleEvent = (id: string) => setValue('events', flip(v.events, id), { shouldValidate: true });

  const build = (x: V): Guest => ({
    id: existing?.id ?? `g-${Date.now().toString(36)}`,
    name: x.name, household: x.household || x.name, phone: formatStored(x.country, x.phone), side: x.side, tags: x.tags as Tag[],
    invites: x.events.map((id) => {
      const old = existing?.invites.find((i) => i.eventId === id);
      return { eventId: id, status: old?.status ?? 'pending', adults: x.adults, children: x.children };
    }),
    addedBy: existing?.addedBy ?? actor, createdAt: existing?.createdAt ?? new Date().toISOString(),
  });

  const submit = handleSubmit((x) => {
    const g = build(x);
    if (existing) { update(existing.id, g); toast.success(t('guests.toastSaved')); return onDone(); }
    const matches = findDuplicates(g, guests);
    if (matches.length) return setDupe({ guest: g, matches });
    add(g); toast.success(t('guests.toastAdded')); onDone();
  });

  if (dupe) {
    const m = dupe.matches[0];
    return (
      <div>
        <p className="flex items-center gap-2 font-medium text-gold-700"><WarningCircle size={20} weight="bold" />{t('dupe.title')}</p>
        <p className="mt-1 text-sm text-ink-soft">{t('dupe.body', { name: dupe.guest.name })}</p>
        <div className="mt-4 rounded-(--radius-card) border border-gold-500/40 bg-gold-100 p-4 text-sm">
          <p className="eyebrow mb-1">{t('dupe.existing')}</p>
          <p className="font-display text-xl">{m.name}</p>
          <p className="text-ink-soft">{m.household} {m.phone && <span dir="ltr">· {m.phone}</span>}</p>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => setDupe(null)}>{t('common.back')}</Button>
          <Button variant="secondary" onClick={() => { add(dupe.guest); toast.success(t('guests.toastAdded')); onDone(); }}>{t('dupe.addAnyway')}</Button>
          <Button onClick={() => { absorb(m.id, dupe.guest); toast.success(t('guests.toastMerged')); onDone(); }}>{t('dupe.merge')}</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label={t('form.name')} error={errors.name?.message} htmlFor="g-name"><input id="g-name" className={inputCls} {...register('name')} autoFocus /></Field>
      <div>
        <Field label={t('form.household')} htmlFor="g-house"><input id="g-house" className={inputCls} {...register('household')} /></Field>
      </div>
      <Field label={t('form.phone')} error={errors.phone?.message} htmlFor="g-phone">
          <div dir="ltr" className="flex gap-2">
            <select aria-label={t('form.country')} className={cn(inputCls, '!w-[5.75rem] shrink-0 !px-2')} value={v.country || DEFAULT_COUNTRY} onChange={(e) => setValue('country', e.target.value, { shouldValidate: !!v.phone })}>
              {COUNTRIES.map((c) => <option key={c.iso} value={c.iso}>{c.iso} +{c.dial}</option>)}
            </select>
            <input
              id="g-phone" inputMode="numeric" autoComplete="tel-national" required aria-required="true"
              maxLength={countryOf(v.country).len} placeholder={countryOf(v.country).example} className={cn(inputCls, 'min-w-0 flex-1 text-base tabular-nums tracking-wide')}
              value={v.phone} onChange={(e) => setValue('phone', cleanNational(e.target.value).slice(0, countryOf(v.country).len), { shouldValidate: true })}
            />
          </div>
          <p className="mt-1 text-xs text-ink-soft">{countryName(v.country, lang)} · {t('form.phoneHint', { n: countryOf(v.country).len })}</p>
      </Field>

      <Field label={t('form.side')}>
        <div className="flex gap-2">{(['bride', 'groom'] as const).map((s) => <ChoiceChip key={s} type="radio" name="side" checked={v.side === s} onChange={() => setValue('side', s)}>{t(`tags.${s}`)}</ChoiceChip>)}</div>
      </Field>
      <Field label={t('form.tags')}>
        <div className="flex flex-wrap gap-2">{TAGS.map((x) => <ChoiceChip key={x} checked={v.tags.includes(x)} onChange={() => toggleTag(x)}>{t(`tags.${x}`)}</ChoiceChip>)}</div>
      </Field>
      <Field label={t('form.events')} error={errors.events?.message as string | undefined}>
        <div className="flex flex-wrap gap-2">{events.map((e) => <ChoiceChip key={e.id} checked={v.events.includes(e.id)} onChange={() => toggleEvent(e.id)}>{eventLabel(e, t)}</ChoiceChip>)}</div>
      </Field>
      <div className="flex flex-wrap gap-8">
        <Field label={t('form.adults')} error={errors.adults?.message}><Stepper label={t('form.adults')} min={1} value={v.adults} onChange={(n) => setValue('adults', n, { shouldValidate: true })} /></Field>
        <Field label={t('form.children')}><Stepper label={t('form.children')} value={v.children} onChange={(n) => setValue('children', n)} /></Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onDone}>{t('common.cancel')}</Button>
        <Button type="submit">{t('common.save')}</Button>
      </div>
    </form>
  );
}
