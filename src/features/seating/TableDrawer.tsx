import { playFeedback } from '@/lib/feedback';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash, WarningDiamond, WarningCircle, ArrowClockwise, ArrowCounterClockwise } from '@phosphor-icons/react';
import { Drawer, DrawerContent, Button, Field, ChoiceChip, Stepper, ConfirmDialog, RsvpBadge, inputCls, toast } from '@/components/ui';
import { useSeating } from '@/stores/seatingStore';
import { SeatSelect } from './GuestTray';
import type { TableLoad } from '@/lib/seating';
import type { TableShape } from '@/types';

interface Props { load?: TableLoad; allLoads: TableLoad[]; eventId: string; editable: boolean; onClose: () => void }

/** Everything about one table: who sits there, its size and shape, and a way to move households without dragging. */
export function TableDrawer({ load, allLoads, eventId, editable, onClose }: Props) {
  const { t } = useTranslation();
  const { updateTable, removeTable, assign } = useSeating();
  const [confirm, setConfirm] = useState(false);
  const table = load?.table;

  return (
    <>
      <Drawer open={!!load} onOpenChange={(o) => !o && onClose()}>
        {load && table && (
          <DrawerContent title={table.name} description={t('seat.seated', { seated: load.seated, cap: table.capacity })}>
            {load.state === 'over' && (
              <p role="alert" className="mb-4 flex items-start gap-2 rounded-(--radius-control) bg-terracotta-100 px-3 py-2 text-sm font-medium text-terracotta-600">
                <WarningCircle size={18} weight="bold" className="mt-0.5 shrink-0" />{t('seat.overBody', { count: load.over })}
              </p>
            )}

            {editable && (
              <div className="space-y-4">
                <Field label={t('seat.tableName')} htmlFor="t-name">
                  <input id="t-name" className={inputCls} value={table.name} onChange={(e) => updateTable(table.id, { name: e.target.value })} onBlur={(e) => !e.target.value.trim() && updateTable(table.id, { name: t('seat.table') })} />
                </Field>
                <p role="status" className="rounded-lg bg-sage-100 px-3 py-2 text-xs font-semibold text-sage-700">✓ {t('upgrade.autoSaved')}</p>
                <Field label={t('seat.chairs')}>
                  <Stepper value={table.capacity} min={1} max={24} label={t('seat.chairs')} onChange={(n) => updateTable(table.id, { capacity: n })} />
                </Field>
                <Field label={t('seat.shape')}>
                  <div className="flex flex-wrap gap-2">
                    {(['round', 'long', 'sofa', 'chairs', 'couple'] as TableShape[]).map((s) => (
                      <ChoiceChip key={s} type="radio" name="shape" checked={table.shape === s} onChange={() => updateTable(table.id, { shape: s })}>{t(`seat.shape_${s}`)}</ChoiceChip>
                    ))}
                  </div>
                </Field>
                <Field label={t('seat.rotation')}>
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label={t('seat.rotateLeft')} onClick={() => updateTable(table.id, { rotation: (((table.rotation ?? 0) - 15) % 360 + 360) % 360 })} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:bg-sage-100"><ArrowCounterClockwise size={16} /></button>
                    <input type="range" min={0} max={345} step={15} value={table.rotation ?? 0} onChange={(e) => updateTable(table.id, { rotation: Number(e.target.value) })} aria-label={t('seat.rotation')} aria-valuetext={t('seat.rotationValue', { deg: table.rotation ?? 0 })} className="h-1.5 flex-1 accent-sage-600" />
                    <button type="button" aria-label={t('seat.rotateRight')} onClick={() => updateTable(table.id, { rotation: ((table.rotation ?? 0) + 15) % 360 })} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:bg-sage-100"><ArrowClockwise size={16} /></button>
                    <output className="w-12 text-end text-sm font-semibold tabular-nums" dir="ltr">{table.rotation ?? 0}°</output>
                  </div>
                  <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={() => updateTable(table.id, { rotation: ((table.rotation ?? 0) + 90) % 360 })}><ArrowClockwise size={14} />{t('seat.rotateBy')}</Button>
                </Field>
              </div>
            )}

            <h3 className="eyebrow mt-6 !font-sans">{t('seat.atThisTable')}</h3>
            {load.parties.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">{t('seat.emptyTable')}</p>
            ) : (
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {load.parties.map((p) => (
                  <li key={p.guest.id} className="space-y-2 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{p.guest.name}</p>
                        <p className="text-xs text-ink-soft">{t('rsvp.people', { count: p.heads })}</p>
                      </div>
                      <RsvpBadge status={p.invite.status} />
                    </div>
                    {editable && (
                      <SeatSelect
                        party={p} loads={allLoads} current={table.id} label={t('seat.moveGuest', { name: p.guest.name })}
                        onPick={(tid) => { assign(eventId, p.guest.id, tid); if (tid) toast(t('seat.toastMoved')); }}
                      />
                    )}
                  </li>
                ))}
              </ul>
            )}

            {load.declined.length > 0 && (
              <div className="mt-5 rounded-(--radius-control) bg-gold-100 p-3 text-sm text-gold-700">
                <p className="flex items-center gap-2 font-semibold"><WarningDiamond size={18} weight="bold" />{t('seat.declinedHolds', { count: load.declined.length })}</p>
                <ul className="mt-2 space-y-1.5">
                  {load.declined.map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-2">
                      <span>{g.name}</span>
                      {editable && <Button size="sm" variant="secondary" onClick={() => assign(eventId, g.id, null)}>{t('seat.release')}</Button>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {editable && (
              <Button variant="danger" className="mt-8 w-full" onClick={() => setConfirm(true)}><Trash size={16} />{t('seat.removeTable')}</Button>
            )}
          </DrawerContent>
        )}
      </Drawer>
      {table && (
        <ConfirmDialog
          open={confirm} onOpenChange={setConfirm}
          title={t('seat.removeTitle', { name: table.name })} description={t('seat.removeBody')} confirmLabel={t('seat.removeTable')}
          onConfirm={() => { removeTable(table.id); onClose(); toast.success(t('seat.toastRemoved')); playFeedback('success'); }}
        />
      )}
    </>
  );
}
