import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from '@phosphor-icons/react';
import { Dialog, DialogContent, DialogClose, Button, Field, Stepper, inputCls, toast } from '@/components/ui';
import { useSeating } from '@/stores/seatingStore';
import { DEFAULT_SEATS } from '@/lib/seating';
import { playFeedback } from '@/lib/feedback';
import type { HallItemKind, TableShape, WeddingEvent } from '@/types';

type Option = { kind: 'seat'; id: TableShape } | { kind: 'stage'; id: HallItemKind };
const OPTIONS: Option[] = [
  { kind: 'seat', id: 'round' }, { kind: 'seat', id: 'long' }, { kind: 'seat', id: 'sofa' }, { kind: 'seat', id: 'chairs' }, { kind: 'seat', id: 'couple' },
  { kind: 'stage', id: 'stage-round' }, { kind: 'stage', id: 'stage-long' }, { kind: 'stage', id: 'stage-elevated' },
];

/** Tiny line drawings so each option is recognisable before it is chosen. */
function Glyph({ id }: { id: string }) {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
      {id === 'round' && <><circle cx="32" cy="20" r="9" {...c} />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={32 + 15 * Math.cos((i / 8) * 6.283)} cy={20 + 15 * Math.sin((i / 8) * 6.283)} r="2" fill="currentColor" />)}</>}
      {id === 'long' && <><rect x="10" y="13" width="44" height="14" rx="4" {...c} />{[16, 26, 38, 48].map((x) => <g key={x}><circle cx={x} cy="7" r="2" fill="currentColor" /><circle cx={x} cy="33" r="2" fill="currentColor" /></g>)}</>}
      {id === 'sofa' && <><rect x="12" y="8" width="40" height="11" rx="5" {...c} /><rect x="8" y="14" width="8" height="18" rx="4" {...c} /><rect x="48" y="14" width="8" height="18" rx="4" {...c} /><rect x="14" y="17" width="36" height="15" rx="4" {...c} /></>}
      {id === 'chairs' && [8, 20, 32, 44].map((x) => <g key={x}><rect x={x} y="8" width="12" height="24" rx="4" {...c} /><circle cx={x + 6} cy="8" r="1.8" fill="currentColor" /></g>)}
      {id === 'couple' && <><path d="M14 32V16Q14 5 32 5Q50 5 50 16V32Z" {...c} /><rect x="18" y="19" width="28" height="13" rx="5" {...c} /><rect x="29" y="8" width="6" height="6" rx="1" transform="rotate(45 32 11)" fill="currentColor" /></>}
      {id === 'stage-round' && <><circle cx="32" cy="20" r="15" {...c} /><circle cx="32" cy="20" r="8" {...c} strokeDasharray="2 3" /></>}
      {id === 'stage-long' && <><rect x="8" y="10" width="48" height="20" rx="6" {...c} />{[16, 24, 32, 40, 48].map((x) => <line key={x} x1={x} x2={x} y1="25" y2="29" {...c} />)}</>}
      {id === 'stage-elevated' && <><rect x="10" y="22" width="44" height="12" rx="3" {...c} /><rect x="16" y="14" width="32" height="10" rx="3" {...c} /><rect x="22" y="6" width="20" height="10" rx="3" {...c} /></>}
    </svg>
  );
}

/** Pick what to add, adjust it, then confirm with Add. Nothing is created (and no sound plays) until Add is pressed. */
export function AddToHallDialog({ event, open, onOpenChange, onAddedTable }: { event: WeddingEvent; open: boolean; onOpenChange: (v: boolean) => void; onAddedTable: (id: string) => void }) {
  const { t } = useTranslation();
  const { addTable, addItem, updateTable } = useSeating();
  const [sel, setSel] = useState<Option | null>(null);
  const [seats, setSeats] = useState(10);
  const [name, setName] = useState('');

  useEffect(() => { if (!open) { setSel(null); setName(''); } }, [open]);

  const keyOf = (o: Option) => (o.kind === 'seat' ? o.id : o.id.replace('-', '_'));
  const labelOf = (o: Option) => t(o.kind === 'seat' ? `seat.shape_${keyOf(o)}` : `seat.${keyOf(o)}`);
  const pick = (o: Option) => { setSel(o); if (o.kind === 'seat') setSeats(DEFAULT_SEATS[o.id]); };

  const confirm = () => {
    if (!sel) return;
    const custom = name.trim();
    if (sel.kind === 'seat') {
      const base = sel.id === 'round' || sel.id === 'long' ? t('seat.table') : t(`seat.shape_${sel.id}`);
      const id = addTable(event.id, base, { shape: sel.id, capacity: seats });
      if (custom) updateTable(id, { name: custom });
      const made = useSeating.getState().tables.find((x) => x.id === id);
      toast.success(t('upgrade.tableAdded', { name: made?.name, count: made?.capacity }));
      onAddedTable(id);
    } else {
      const finalName = custom || t(`seat.${keyOf(sel)}`);
      addItem(event.id, sel.id, finalName);
      toast.success(t('seat.toastItemAdded', { name: finalName }));
    }
    playFeedback('success');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('seat.addToHall')} description={t('seat.addToHallBody')} className="w-[min(94vw,40rem)]">
        <div data-silent>
          {(['seat', 'stage'] as const).map((group) => (
            <section key={group} className="mb-4">
              <h3 className="eyebrow mb-2 !font-sans">{t(group === 'seat' ? 'seat.groupSeating' : 'seat.groupStages')}</h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {OPTIONS.filter((o) => o.kind === group).map((o) => {
                  const on = sel?.id === o.id;
                  return (
                    <li key={o.id}>
                      <button type="button" aria-pressed={on} onClick={() => pick(o)} className={`group relative flex h-full w-full flex-col items-center gap-1 rounded-(--radius-card) border p-3 text-center transition hover:-translate-y-0.5 hover:border-gold-500 hover:shadow-soft focus-visible:border-gold-500 ${on ? 'border-gold-500 bg-gold-100/70 ring-2 ring-gold-500/40' : 'border-line bg-paper'}`}>
                        {on && <span className="absolute end-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-sage-600 text-white"><Check size={12} weight="bold" aria-hidden /></span>}
                        <span className={on ? 'text-gold-700' : 'text-sage-700 transition-colors group-hover:text-gold-700'}><Glyph id={o.id} /></span>
                        <span className="text-sm font-medium">{labelOf(o)}</span>
                        <span className="text-xs text-ink-soft">{t(`seat.desc_${keyOf(o)}`)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          <div className="rounded-(--radius-card) bg-sage-100/60 p-4" aria-live="polite">
            {!sel ? <p className="text-sm text-ink-soft">{t('seat.pickFirst')}</p> : (
              <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <Field label={t('seat.nameOptional')} htmlFor="hall-name"><input id="hall-name" className={inputCls} value={name} placeholder={t('seat.namePh')} onChange={(e) => setName(e.target.value)} maxLength={40} /></Field>
                {sel.kind === 'seat' && <Field label={t('seat.chairs')}><Stepper value={seats} min={1} max={24} label={t('seat.chairs')} onChange={setSeats} /></Field>}
              </div>
            )}
          </div>
        </div>

        {/* Add sits at the start (bottom-left in English). */}
        <div className="mt-6 flex items-center justify-between gap-2">
          <Button onClick={confirm} disabled={!sel}>{sel ? `${t('common.add')}: ${labelOf(sel)}` : t('common.add')}</Button>
          <DialogClose asChild><Button variant="ghost">{t('common.cancel')}</Button></DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
