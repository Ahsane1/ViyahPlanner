import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarBlank } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useUi } from '@/stores/uiStore';
import { Dialog, DialogContent } from './Dialog';
import { Calendar } from './Calendar';
import { inputCls } from './Form';
import { haptic } from '@/lib/haptics';
import { isIso, shortDate } from '@/lib/dates';

interface Props {
  id?: string;
  /** 'yyyy-mm-dd', or '' for nothing chosen. */
  value: string;
  onChange: (iso: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  /** Visible label for screen readers when there is no <label htmlFor>. */
  label?: string;
  className?: string;
}

/** A field that opens a calendar. Replaces the browser's native date input so it looks and behaves the same everywhere. */
export function DatePicker({ id, value, onChange, min, max, disabled, label, className }: Props) {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        id={id} type="button" disabled={disabled} aria-label={label} aria-haspopup="dialog"
        onClick={() => { haptic('tap'); setOpen(true); }}
        className={cn(inputCls, 'flex items-center justify-between gap-2 text-start disabled:cursor-not-allowed disabled:opacity-60', !isIso(value) && 'text-ink-soft/70', className)}
      >
        <span className="truncate whitespace-nowrap" dir="auto">{isIso(value) ? shortDate(value, lang) : t('cal.pick')}</span>
        <CalendarBlank size={18} className="shrink-0 text-ink-soft" aria-hidden />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={t('cal.pick')} className="w-[min(92vw,22rem)]">
          <Calendar value={value} min={min} max={max} onSelect={(iso) => { onChange(iso); setOpen(false); }} />
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Date from the calendar plus a time input. Value is 'yyyy-mm-ddTHH:mm', the same shape datetime-local used. */
export function DateTimePicker({ id, value, onChange, disabled, className }: { id?: string; value: string; onChange: (v: string) => void; disabled?: boolean; className?: string }) {
  const { t } = useTranslation();
  const [d, tm] = value.split('T');
  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)_8.5rem] gap-2', className)}>
      <DatePicker id={id} value={d ?? ''} disabled={disabled} onChange={(iso) => onChange(`${iso}T${tm || '19:00'}`)} />
      <input type="time" dir="ltr" aria-label={t('cal.time')} disabled={disabled} className={inputCls} value={tm ?? ''} onChange={(e) => d && onChange(`${d}T${e.target.value}`)} />
    </div>
  );
}