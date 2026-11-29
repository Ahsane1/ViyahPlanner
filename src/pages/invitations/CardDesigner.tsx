import { useTranslation } from 'react-i18next';
import { Check, ArrowCounterClockwise } from '@phosphor-icons/react';
import { Button, ChoiceChip, DatePicker, Field, Switch, inputCls } from '@/components/ui';
import { InvitationCard } from '@/components/shared/InvitationCard';
import { useWedding } from '@/stores/weddingStore';
import { FONT_IDS, HEADER_IDS, PALETTE_IDS, STYLE_IDS, defaultDesign, presetPalettes, type CardDesign, type PaletteId } from '@/lib/cardStyles';
import { haptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';

const THUMB_W = 360; // render the real card at this width, then scale it down, so thumbnails are always accurate

/** A style option: the real card, shrunk. Radio semantics, tick on the chosen one so it is not colour alone. */
function StyleThumb({ id, selected, disabled, onPick }: { id: CardDesign['style']; selected: boolean; disabled: boolean; onPick: () => void }) {
  const { t } = useTranslation();
  return (
    <button
      type="button" role="radio" aria-checked={selected} disabled={disabled} onClick={onPick}
      className={cn('group relative flex flex-col gap-2 rounded-(--radius-card) border-2 p-2 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-700 disabled:opacity-60', selected ? 'border-sage-600 bg-sage-100/60' : 'border-line bg-paper hover:border-sage-300')}
    >
      <span className="pointer-events-none relative block aspect-[3/4] overflow-hidden rounded-[3px] bg-ivory" aria-hidden>
        <span className="absolute start-0 top-0 block origin-top-left" style={{ width: THUMB_W, transform: 'scale(var(--thumb-scale))' }}>
          <InvitationCard design={{ style: id }} />
        </span>
      </span>
      <span className="flex items-center gap-1 text-sm font-medium">{selected && <Check size={14} weight="bold" />}{t(`cs.styleName.${id}`)}</span>
    </button>
  );
}

function Swatch({ id, selected, disabled, onPick, custom }: { id: PaletteId; selected: boolean; disabled: boolean; onPick: () => void; custom: CardDesign['custom'] }) {
  const { t } = useTranslation();
  const bg = id === 'custom' ? custom.bg : presetPalettes[id].bg;
  const paper = id === 'custom' ? custom.paper : presetPalettes[id].paper;
  return (
    <button
      type="button" role="radio" aria-checked={selected} disabled={disabled} onClick={onPick}
      className={cn('flex items-center gap-2 rounded-full border py-1.5 pe-3.5 ps-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-700 disabled:opacity-60', selected ? 'border-sage-600 bg-sage-100 text-sage-700' : 'border-line bg-paper text-ink-soft hover:border-sage-300')}
    >
      <span aria-hidden className="relative h-7 w-7 overflow-hidden rounded-full border border-ink/20" style={{ background: bg }}>
        <span className="absolute inset-y-0 end-0 w-1/2" style={{ background: paper }} />
      </span>
      {selected && <Check size={13} weight="bold" />}
      {t(`cs.pal.${id}`)}
    </button>
  );
}

function ColourInput({ id, label, value, disabled, onChange }: { id: string; label: string; value: string; disabled: boolean; onChange: (v: string) => void }) {
  return (
    <label htmlFor={id} className="flex items-center justify-between gap-3 rounded-(--radius-control) border border-line bg-paper px-3 py-2 text-sm">
      {label}
      <input id={id} type="color" value={value} disabled={disabled} onChange={(e) => { haptic('select'); onChange(e.target.value); }} className="h-8 w-12 cursor-pointer rounded border border-ink/20 bg-transparent p-0.5 disabled:cursor-not-allowed" />
    </label>
  );
}

export function CardDesigner({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation();
  const w = useWedding();
  const d = w.design;
  const set = (patch: Partial<CardDesign>) => { if (!disabled) w.updateDesign(patch); };
  const toggles: [keyof Pick<CardDesign, 'ornament' | 'monogram' | 'showDetails' | 'showDeadline'>, string][] = [
    ['ornament', 'cs.ornament'], ['monogram', 'cs.monogram'], ['showDetails', 'cs.showDetails'], ['showDeadline', 'cs.showDeadline'],
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-7" style={{ ['--thumb-scale' as string]: '0.37' }}>
        <div>
          <h2 className="text-2xl">{t('cs.title')}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t('cs.sub')}</p>
        </div>

        <Field label={t('cs.style')}>
          <div role="radiogroup" aria-label={t('cs.style')} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {STYLE_IDS.map((id) => <StyleThumb key={id} id={id} selected={d.style === id} disabled={disabled} onPick={() => set({ style: id })} />)}
          </div>
        </Field>

        <Field label={t('cs.colours')}>
          <div role="radiogroup" aria-label={t('cs.colours')} className="flex flex-wrap gap-2">
            {PALETTE_IDS.map((id) => <Swatch key={id} id={id} selected={d.palette === id} disabled={disabled} custom={d.custom} onPick={() => set({ palette: id })} />)}
          </div>
          {d.palette === 'custom' && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2" aria-label={t('cs.custom')}>
              <ColourInput id="cc-bg" label={t('cs.customBg')} value={d.custom.bg} disabled={disabled} onChange={(v) => set({ custom: { ...d.custom, bg: v } })} />
              <ColourInput id="cc-paper" label={t('cs.customPaper')} value={d.custom.paper} disabled={disabled} onChange={(v) => set({ custom: { ...d.custom, paper: v } })} />
              <ColourInput id="cc-text" label={t('cs.customText')} value={d.custom.text} disabled={disabled} onChange={(v) => set({ custom: { ...d.custom, text: v } })} />
              <ColourInput id="cc-accent" label={t('cs.customAccent')} value={d.custom.accent} disabled={disabled} onChange={(v) => set({ custom: { ...d.custom, accent: v } })} />
            </div>
          )}
        </Field>

        <Field label={t('cs.font')}>
          <div className="flex flex-wrap gap-2">
            {FONT_IDS.map((id) => <ChoiceChip key={id} type="radio" name="card-font" checked={d.font === id} onChange={() => set({ font: id })}>{t(`cs.fontName.${id}`)}</ChoiceChip>)}
          </div>
        </Field>

        <Field label={t('cs.header')}>
          <div className="flex flex-wrap gap-2">
            {HEADER_IDS.map((id) => <ChoiceChip key={id} type="radio" name="card-header" checked={d.header === id} onChange={() => set({ header: id })}>{t(`cs.headerName.${id}`)}</ChoiceChip>)}
          </div>
        </Field>

        <div>
          <p className="mb-2 text-sm font-medium">{t('cs.show')}</p>
          <ul className="divide-y divide-line border-y border-line">
            {toggles.map(([key, label]) => (
              <li key={key} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span>{t(label)}</span>
                <Switch checked={d[key]} disabled={disabled} label={t(label)} onChange={(v) => set({ [key]: v })} />
              </li>
            ))}
          </ul>
        </div>

        <fieldset className="space-y-4">
          <legend className="mb-2 text-sm font-medium">{t('cs.details')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('cs.weddingDate')} htmlFor="cd-date"><DatePicker id="cd-date" value={w.weddingDate} disabled={disabled} onChange={(iso) => w.update({ weddingDate: iso })} /></Field>
            <Field label={t('cs.time')} htmlFor="cd-time"><input id="cd-time" type="time" dir="ltr" disabled={disabled} className={inputCls} value={w.time} onChange={(e) => w.update({ time: e.target.value })} /></Field>
          </div>
          <Field label={t('cs.venue')} htmlFor="cd-venue"><input id="cd-venue" disabled={disabled} className={inputCls} value={w.venue} onChange={(e) => w.update({ venue: e.target.value })} /></Field>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" disabled={disabled} onClick={() => w.updateDesign(defaultDesign)}><ArrowCounterClockwise size={16} />{t('cs.reset')}</Button>
          <p className="text-xs text-ink-soft">{t('cs.hapticNote')}</p>
        </div>
      </div>

      <div>
        <div className="lg:sticky lg:top-6">
          <p className="eyebrow mb-3 !font-sans">{t('cs.preview')}</p>
          <InvitationCard guestName="Nasir Ahmed Chaudhry" />
        </div>
      </div>
    </div>
  );
}