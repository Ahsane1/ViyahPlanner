import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, Button, DateTimePicker, Field, ChoiceChip, inputCls, toast } from '@/components/ui';
import { useUi } from '@/stores/uiStore';
import { useEvents } from '@/stores/eventStore';
import { useActivity } from '@/stores/activityStore';
import { useSession } from '@/stores/sessionStore';
import type { EventKind, WeddingEvent } from '@/types';

const KINDS: EventKind[] = ['dholki', 'mehndi', 'baraat', 'walima', 'other'];
const toLocalInput = (iso: string) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

export function EventFormDialog() {
  const { t } = useTranslation();
  const { eventForm, closeEventForm } = useUi();
  const editing = useEvents((s) => s.events.find((e) => e.id === eventForm.eventId));
  return (
    <Dialog open={eventForm.open} onOpenChange={(o) => !o && closeEventForm()}>
      <DialogContent title={editing ? t('form.editEvent') : t('form.addEvent')}>
        <Body existing={editing} onDone={closeEventForm} />
      </DialogContent>
    </Dialog>
  );
}

function Body({ existing, onDone }: { existing?: WeddingEvent; onDone: () => void }) {
  const { t } = useTranslation();
  const { add, update } = useEvents();
  const log = useActivity((s) => s.log);
  const actor = useSession((s) => s.user.name);

  const schema = useMemo(() => z.object({
    kind: z.enum(['dholki', 'mehndi', 'baraat', 'walima', 'other']),
    title: z.string().trim().min(2, t('form.nameError')),
    date: z.string().min(1, t('form.dateError')),
    venue: z.string().trim().min(3, t('form.venueError')),
    capacity: z.number({ error: t('form.capacityError') }).min(1, t('form.capacityError')),
  }), [t]);
  type V = z.infer<typeof schema>;

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<V>({
    resolver: zodResolver(schema),
    defaultValues: { kind: existing?.kind ?? 'mehndi', title: existing?.title ?? '', date: existing ? toLocalInput(existing.date) : '2027-02-12T19:00', venue: existing?.venue ?? '', capacity: existing?.capacity ?? 100 },
  });
  const kind = watch('kind');
  const date = watch('date');

  const submit = handleSubmit((x) => {
    const payload = { ...x, date: new Date(x.date).toISOString() };
    if (existing) { update(existing.id, payload); log(actor, 'edited', x.title); toast.success(t('ev.toastSaved')); }
    else { add({ id: `ev-${Date.now().toString(36)}`, ...payload }); log(actor, 'added', x.title); toast.success(t('ev.toastAdded')); }
    onDone();
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label={t('form.eventKind')}>
        <div className="flex flex-wrap gap-2">{KINDS.map((k) => <ChoiceChip key={k} type="radio" name="kind" checked={kind === k} onChange={() => setValue('kind', k)}>{t(`events.${k}`)}</ChoiceChip>)}</div>
      </Field>
      <Field label={t('form.eventTitle')} error={errors.title?.message} htmlFor="e-title"><input id="e-title" className={inputCls} placeholder={kind === 'other' ? t('form.eventTitleOther') : undefined} {...register('title')} /></Field>
      <Field label={t('form.date')} error={errors.date?.message} htmlFor="e-date"><DateTimePicker id="e-date" value={date} onChange={(v) => setValue('date', v, { shouldValidate: true })} /></Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <Field label={t('form.venue')} error={errors.venue?.message} htmlFor="e-venue"><input id="e-venue" className={inputCls} {...register('venue')} /></Field>
        <Field label={t('form.capacity')} error={errors.capacity?.message} htmlFor="e-cap"><input id="e-cap" type="number" min={1} className={inputCls} {...register('capacity', { valueAsNumber: true })} /></Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onDone}>{t('common.cancel')}</Button>
        <Button type="submit">{t('common.save')}</Button>
      </div>
    </form>
  );
}
