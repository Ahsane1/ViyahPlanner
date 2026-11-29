import { useTranslation } from 'react-i18next';
import { CheckCircle } from '@phosphor-icons/react';
import { Dialog, DialogContent, Button, Tag, toast } from '@/components/ui';
import { useGuests } from '@/stores/guestStore';
import { findAllDuplicatePairs, pairKey } from '@/lib/duplicates';
import type { Guest } from '@/types';

function Card({ g, onKeep }: { g: Guest; onKeep: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-1 flex-col rounded-(--radius-card) border border-line bg-ivory p-3.5 text-sm">
      <p className="font-display text-xl leading-tight">{g.name}</p>
      <p className="text-ink-soft">{g.household}</p>
      {g.phone && <p className="mt-1 text-ink-soft" dir="ltr">{g.phone}</p>}
      <div className="mt-2 flex flex-wrap gap-1"><Tag>{t(`tags.${g.side}`)}</Tag>{g.tags.map((x) => <Tag key={x}>{t(`tags.${x}`)}</Tag>)}</div>
      <p className="mt-2 text-xs text-ink-soft">{t('drawer.history', { name: g.addedBy })}</p>
      <Button size="sm" variant="secondary" className="mt-3 self-start" onClick={onKeep}>{t('dupe.keep')}</Button>
    </div>
  );
}

export function DuplicatesDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useTranslation();
  const { guests, dismissed, dismissPair, merge } = useGuests();
  const pairs = findAllDuplicatePairs(guests, dismissed);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('dupe.reviewTitle')} description={t('dupe.reviewBody')} className="max-h-[90dvh] w-[min(94vw,40rem)] overflow-y-auto">
        {pairs.length === 0 ? (
          <p className="flex items-center gap-2 py-6 text-sage-700"><CheckCircle size={22} weight="light" />{t('dupe.none')}</p>
        ) : (
          <ul className="space-y-6">
            {pairs.map(([a, b]) => (
              <li key={pairKey(a, b)}>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Card g={a} onKeep={() => { merge(a.id, b.id); toast.success(t('guests.toastMerged')); }} />
                  <Card g={b} onKeep={() => { merge(b.id, a.id); toast.success(t('guests.toastMerged')); }} />
                </div>
                <button className="mt-2 text-sm text-ink-soft underline underline-offset-4 hover:text-ink" onClick={() => dismissPair(pairKey(a, b))}>{t('dupe.notDupe')}</button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
