import { useRef, useState } from 'react';
import { CardTextField } from '@/components/shared/CardTextField';
import { shrink } from '@/lib/photo';
import { playFeedback } from '@/lib/feedback';
import { toast } from '@/components/ui';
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
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const upload = async (file?: File) => {
    if (!file || disabled) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { toast.error(t('upgrade.uploadInvalid')); playFeedback('error'); return; }
    setUploading(true);
    try {
      const image = await shrink(file, 1800, 0.87);
      if (image.length > 1_300_000) throw new Error('Image too large');
      // The demo persists in this browser; test quota before updating the state.
      const persisted = JSON.parse(localStorage.getItem('viyah-wedding') ?? '{"state":{},"version":2}');
      localStorage.setItem('viyah-wedding', JSON.stringify({ ...persisted, state: { ...persisted.state, ...useWedding.getState(), customCard: image } }));
      w.update({ customCard: image }); toast.success(t('upgrade.uploadSuccess')); playFeedback('success');
    } catch { toast.error(t('upgrade.uploadError')); playFeedback('error'); }
    finally { setUploading(false); }
  };
  const set = (patch: Partial<CardDesign>) => { if (!disabled && !w.customCard) w.updateDesign(patch); };
  const toggles: [keyof Pick<CardDesign, 'ornament' | 'monogram' | 'showDeadline'>, string][] = [
    ['ornament', 'cs.ornament'], ['monogram', 'cs.monogram'], ['showDeadline', 'cs.showDeadline'],
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-7" style={{ ['--thumb-scale' as string]: '0.37' }}>
        <div>
          <h2 className="text-2xl">{t('cs.title')}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t('cs.sub')}</p>
        </div>

        <section className="rounded-(--radius-card) border border-gold-500/50 bg-gold-100/40 p-4" aria-label={t('upgrade.uploadTitle')}>
          <h3 className="text-xl">{t('upgrade.uploadTitle')}</h3><p className="mt-1 text-sm text-ink-soft">{t('upgrade.uploadHint')}</p>
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ''; }} />
          <div className="mt-3 flex flex-wrap items-center gap-2"><Button disabled={disabled || uploading} onClick={() => fileInput.current?.click()}>{uploading ? t('upgrade.uploading') : w.customCard ? t('upgrade.replace') : t('upgrade.upload')}</Button>
          {w.customCard && <Button variant="secondary" disabled={disabled || uploading} onClick={() => { w.update({ customCard: null }); toast.success(t('upgrade.templateRestored')); }}>{t('upgrade.useTemplate')}</Button>}</div>
          {w.customCard && <p role="status" className="mt-2 text-sm font-semibold text-sage-700">✓ {t('upgrade.uploadActive')}</p>}
        </section>
        <fieldset disabled={disabled || !!w.customCard} className="space-y-7 disabled:opacity-60">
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
          <div className="flex items-start justify-between gap-4 rounded-(--radius-control) border border-line bg-paper px-3 py-3 text-sm">
            <span><span className="block font-medium">{t('cs.showDetails')}</span><span className="mt-0.5 block text-xs text-ink-soft">{t('cs.detailsHint')}</span></span>
            <Switch checked={d.showDetails} disabled={disabled} label={t('cs.showDetails')} onChange={(v) => set({ showDetails: v })} />
          </div>
          {d.showDetails ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('cs.weddingDate')} htmlFor="cd-date"><DatePicker id="cd-date" value={w.weddingDate} disabled={disabled} onChange={(iso) => w.update({ weddingDate: iso })} /></Field>
                <Field label={t('cs.time')} htmlFor="cd-time"><input id="cd-time" type="time" dir="ltr" disabled={disabled} className={inputCls} value={w.time} onChange={(e) => w.update({ time: e.target.value })} /></Field>
              </div>
              <CardTextField label={t('cs.venue')} kind="venue" disabled={disabled} value={w.venue} onChange={(v) => w.update({ venue: v })} />
            </>
          ) : (
            <p role="status" className="rounded-(--radius-control) bg-sage-100 px-3 py-2 text-sm text-ink-soft">{t('cs.detailsOff')}</p>
          )}
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" disabled={disabled} onClick={() => { w.updateDesign(defaultDesign); toast.success(t('upgrade.templateRestored')); }}><ArrowCounterClockwise size={16} />{t('cs.reset')}</Button>
          <p className="text-xs text-ink-soft">{t('cs.hapticNote')}</p>
        </div>
        </fieldset>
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