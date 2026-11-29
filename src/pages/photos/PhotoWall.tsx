import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Images, Trash, DownloadSimple } from '@phosphor-icons/react';
import { ConfirmDialog, EmptyState, Button } from '@/components/ui';
import { usePhotos, type Photo } from '@/stores/photoStore';
import { useUi } from '@/stores/uiStore';
import { timeAgo } from '@/lib/format';

/** Organizer view of the guest photo wall. Guests add photos from their own invitation link. */
export default function PhotoWall() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { photos, remove } = usePhotos();
  const [del, setDel] = useState<Photo | null>(null);

  return (
    <div>
      <p className="eyebrow">{t('nav.photos')}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{t('photos.title')}</h1>
      <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('photos.sub')}</p>
      <div className="gold-rule my-6" />
      {photos.length === 0 ? (
        <EmptyState icon={Images} title={t('photos.emptyTitle')} description={t('photos.emptyBody')} />
      ) : (
        <ul className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>li]:mb-4">
          {photos.map((p) => (
            <li key={p.id} className="break-inside-avoid overflow-hidden rounded-(--radius-card) bg-paper shadow-soft">
              <img src={p.src} alt={t('photos.alt', { name: p.by })} loading="lazy" className="w-full" />
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <p className="min-w-0 truncate text-xs text-ink-soft">{p.by} · {timeAgo(p.at, lang)}</p>
                <span className="flex shrink-0">
                  <a href={p.src} download={`viyah-${p.id.slice(0, 6)}.jpg`} aria-label={t('photos.download')} className="grid h-8 w-8 place-items-center rounded hover:bg-sage-100"><DownloadSimple size={16} /></a>
                  <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={t('common.delete')} onClick={() => setDel(p)}><Trash size={16} /></Button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title={t('photos.deleteTitle')} description={t('photos.deleteBody')} confirmLabel={t('common.delete')} onConfirm={() => { if (del) remove(del.id); setDel(null); }} />
    </div>
  );
}
