import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Camera, ArrowLeft } from '@phosphor-icons/react';
import { Button, toast } from '@/components/ui';
import { useGuests } from '@/stores/guestStore';
import { usePhotos, PHOTO_LIMIT } from '@/stores/photoStore';
import { findByToken } from '@/lib/invite';
import { shrink } from '@/lib/photo';

/** No-login photo wall for guests: big buttons, one job. */
export default function GuestPhotos() {
  const { t } = useTranslation();
  const { token } = useParams();
  const guest = useGuests((s) => findByToken(token, s.guests));
  const { photos, add } = usePhotos();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  if (!guest) return <p className="py-16 text-center">{t('rsvp.notFoundTitle')}</p>;

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    let added = 0, full = false;
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('image/')) continue;
      try { if (add(guest.name, await shrink(f))) added++; else { full = true; break; } } catch { toast.error(t('photos.failed')); }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    if (added) toast.success(t('photos.added', { count: added }));
    if (full) toast.warning(t('photos.full', { max: PHOTO_LIMIT }));
  };

  return (
    <div className="space-y-6 pt-4">
      <Link to={`/rsvp/${token}`} className="inline-flex items-center gap-2 text-base text-sage-700 underline underline-offset-4"><ArrowLeft size={18} className="rtl:-scale-x-100" />{t('photos.back')}</Link>
      <div>
        <h1 className="text-4xl">{t('photos.guestTitle')}</h1>
        <p className="mt-1 text-ink-soft">{t('photos.guestBody')}</p>
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" id="photo-input" onChange={(e) => onFiles(e.target.files)} />
      <Button size="xl" className="w-full" disabled={busy} onClick={() => input.current?.click()}><Camera size={24} />{busy ? t('common.loading') : t('photos.add')}</Button>
      {photos.length > 0 && (
        <ul className="columns-2 gap-3 [&>li]:mb-3">
          {photos.map((p) => <li key={p.id} className="break-inside-avoid overflow-hidden rounded-(--radius-card)"><img src={p.src} alt={t('photos.alt', { name: p.by })} loading="lazy" className="w-full" /></li>)}
        </ul>
      )}
    </div>
  );
}
