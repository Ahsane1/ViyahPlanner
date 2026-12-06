import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Images, Trash, DownloadSimple, ImagesSquare, UploadSimple } from '@phosphor-icons/react';
import { ConfirmDialog, EmptyState, Button, toast } from '@/components/ui';
import { useSession } from '@/stores/sessionStore';
import { useActivity } from '@/stores/activityStore';
import { shrink } from '@/lib/photo';
import { cn } from '@/lib/utils';
import { usePhotos, PHOTO_LIMIT, type Photo } from '@/stores/photoStore';
import { useUi } from '@/stores/uiStore';
import { timeAgo } from '@/lib/format';

/** Organizer view of the guest photo wall. Guests add photos from their own invitation link. */
export default function PhotoWall() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { photos, remove, add } = usePhotos();
  const user = useSession((s) => s.user);
  const log = useActivity((s) => s.log);
  const [del, setDel] = useState<Photo | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  // Owners and co-organizers can add straight from their gallery. The wall is a shared surface, so the upload is logged.
  const onFiles = async (files: FileList | File[] | null) => {
    if (!files?.length) return;
    setBusy(true);
    let added = 0, full = false;
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('image/')) continue;
      try { if (add(user.name, await shrink(f))) added++; else { full = true; break; } } catch { toast.error(t('photos.failed')); }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    if (added) { toast.success(t('photos.added', { count: added })); log(user.name, 'added', t('photos.activity', { count: added })); }
    if (full) toast.warning(t('photos.full', { max: PHOTO_LIMIT }));
  };

  return (
    <div>
      <p className="eyebrow">{t('nav.photos')}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{t('photos.title')}</h1>
      <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('photos.sub')}</p>
      <div className="gold-rule my-6" />
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" id="wall-input" aria-label={t('photos.addGallery')} onChange={(e) => onFiles(e.target.files)} />
      <div
        data-tour="photo-drop"
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}
        className={cn('mb-6 flex flex-wrap items-center justify-between gap-4 rounded-(--radius-card) border-2 border-dashed px-5 py-4 transition-colors print:hidden', over ? 'border-gold-500 bg-gold-100/70' : 'border-sage-300 bg-paper/60')}
      >
        <p className="flex items-center gap-3 text-sm text-ink-soft"><span className="grid h-11 w-11 place-items-center rounded-full bg-sage-100 text-sage-700 ring-1 ring-gold-500/40"><UploadSimple size={22} weight="light" /></span>{t('photos.dropHint')}</p>
        <Button disabled={busy} onClick={() => input.current?.click()}><ImagesSquare size={18} />{busy ? t('photos.adding') : t('photos.addGallery')}</Button>
      </div>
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
