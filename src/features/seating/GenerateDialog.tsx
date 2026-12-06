import { playFeedback } from '@/lib/feedback';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, Button, Field, ChoiceChip, Stepper, toast } from '@/components/ui';
import { useSeating } from '@/stores/seatingStore';
import type { TableShape, WeddingEvent } from '@/types';

/** Creates a first set of tables sized to the venue, so the organizer starts from a plan rather than a blank floor. */
export function GenerateDialog({ event, open, onOpenChange }: { event: WeddingEvent; open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useTranslation();
  const generate = useSeating((s) => s.generate);
  const [seats, setSeats] = useState(10);
  const [shape, setShape] = useState<TableShape>('round');
  const [count, setCount] = useState(Math.min(40, Math.max(1, Math.ceil(event.capacity / 10))));
  const total = seats * count;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t('seat.generateTitle')} description={t('seat.generateBody', { cap: event.capacity })}
        footer={<>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>{t('common.cancel')}</Button>
          <Button onClick={() => { generate(event.id, count, seats, shape, t('seat.table')); onOpenChange(false); toast.success(t('seat.toastGenerated', { count })); playFeedback('success'); }}>{t('seat.generate')}</Button>
        </>}
      >
        <div className="space-y-5">
          <Field label={t('seat.tableCount')}><Stepper value={count} min={1} max={40} label={t('seat.tableCount')} onChange={setCount} /></Field>
          <Field label={t('seat.chairs')}><Stepper value={seats} min={1} max={24} label={t('seat.chairs')} onChange={setSeats} /></Field>
          <Field label={t('seat.shape')}>
            <div className="flex gap-2">
              {(['round', 'long'] as TableShape[]).map((s) => <ChoiceChip key={s} type="radio" name="gshape" checked={shape === s} onChange={() => setShape(s)}>{t(`seat.shape_${s}`)}</ChoiceChip>)}
            </div>
          </Field>
          <p className="text-sm text-ink-soft" aria-live="polite">{t('seat.totalChairs', { total, cap: event.capacity })}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
