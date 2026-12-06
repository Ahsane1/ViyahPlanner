import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, UploadSimple, DownloadSimple, MagnifyingGlass, UsersThree, WarningCircle } from '@phosphor-icons/react';
import { Button, EmptyState, Skeleton, inputCls } from '@/components/ui';
import { GuestTable } from '@/features/guests/GuestTable';
import { ImportDialog } from '@/features/guests/ImportDialog';
import { DuplicatesDialog } from '@/features/guests/DuplicatesDialog';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useUi } from '@/stores/uiStore';
import { useFakeLoading } from '@/hooks/useFakeLoading';
import { findAllDuplicatePairs } from '@/lib/duplicates';
import { exportGuests } from '@/lib/csv';
import { cn } from '@/lib/utils';
import type { RsvpStatus, Side, Tag } from '@/types';

export default function Guests() {
  const { t } = useTranslation();
  const loading = useFakeLoading();
  const { guests, dismissed } = useGuests();
  const { events, activeEventId } = useEvents();
  const { openGuest, openGuestForm } = useUi();
  const [q, setQ] = useState('');
  const [side, setSide] = useState<Side | ''>('');
  const [tag, setTag] = useState<Tag | ''>('');
  const [status, setStatus] = useState<RsvpStatus | ''>('');
  const [importOpen, setImportOpen] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);

  const dupCount = useMemo(() => findAllDuplicatePairs(guests, dismissed).length, [guests, dismissed]);
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return guests.filter((g) => {
      const inv = activeEventId === 'all' ? g.invites : g.invites.filter((i) => i.eventId === activeEventId);
      if (activeEventId !== 'all' && !inv.length) return false;
      if (side && g.side !== side) return false;
      if (tag && !g.tags.includes(tag)) return false;
      if (status && !inv.some((i) => i.status === status)) return false;
      if (s && !`${g.name} ${g.household ?? ''} ${g.phone ?? ''}`.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [guests, q, side, tag, status, activeEventId]);

  const hasFilter = !!(q || side || tag || status);
  const clear = () => { setQ(''); setSide(''); setTag(''); setStatus(''); };
  const sel = cn(inputCls, 'h-10 w-auto min-w-36');

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t('nav.guests')}</p>
          <h1 className="mt-1 text-4xl">{t('guests.title')}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t('guests.count', { count: filtered.length })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button data-tour="guest-import" variant="secondary" onClick={() => setImportOpen(true)}><UploadSimple size={16} />{t('guests.import')}</Button>
          <Button variant="secondary" onClick={() => exportGuests(filtered, events)}><DownloadSimple size={16} />{t('guests.export')}</Button>
          <Button data-tour="guest-add" onClick={() => openGuestForm()}><Plus size={16} weight="bold" />{t('guests.add')}</Button>
        </div>
      </div>
      <div className="gold-rule my-6" />

      {dupCount > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-(--radius-card) border border-gold-500/40 bg-gold-100 px-4 py-3 text-sm">
          <span className="inline-flex items-center gap-2 text-gold-700"><WarningCircle size={20} weight="bold" />{t('guests.dupes', { count: dupCount })}</span>
          <Button size="sm" variant="gold" onClick={() => setDupOpen(true)}>{t('guests.review')}</Button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1">
          <MagnifyingGlass size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('guests.search')} aria-label={t('guests.search')} className={cn(inputCls, 'h-10 ps-10')} />
        </div>
        <select aria-label={t('guests.side')} value={side} onChange={(e) => setSide(e.target.value as Side | '')} className={sel}>
          <option value="">{t('guests.side')}: {t('common.all')}</option>
          {(['bride', 'groom'] as const).map((x) => <option key={x} value={x}>{t(`tags.${x}`)}</option>)}
        </select>
        <select aria-label={t('guests.tag')} value={tag} onChange={(e) => setTag(e.target.value as Tag | '')} className={sel}>
          <option value="">{t('guests.tag')}: {t('common.all')}</option>
          {(['family', 'friends', 'vip', 'elders'] as const).map((x) => <option key={x} value={x}>{t(`tags.${x}`)}</option>)}
        </select>
        <select aria-label={t('guests.status')} value={status} onChange={(e) => setStatus(e.target.value as RsvpStatus | '')} className={sel}>
          <option value="">{t('guests.status')}: {t('common.all')}</option>
          {(['confirmed', 'pending', 'declined'] as const).map((x) => <option key={x} value={x}>{t(`status.${x}`)}</option>)}
        </select>
        {hasFilter && <Button variant="ghost" size="md" onClick={clear}>{t('common.clear')}</Button>}
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
      ) : guests.length === 0 ? (
        <EmptyState icon={UsersThree} title={t('empty.guestsTitle')} description={t('empty.guestsBody')} action={<Button onClick={() => openGuestForm()}>{t('empty.add')}</Button>} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={MagnifyingGlass} title={t('guests.noneTitle')} description={t('guests.noneBody')} action={<Button variant="secondary" onClick={clear}>{t('common.clear')}</Button>} />
      ) : (
        <GuestTable data={filtered} onOpen={openGuest} />
      )}

      <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
      <DuplicatesDialog open={dupOpen} onOpenChange={setDupOpen} />
    </div>
  );
}
