import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent } from '@/components/ui';
import { tokenFor, linkFor } from '@/lib/invite';
import type { Guest } from '@/types';

/** The QR encodes only the token; the check-in scanner accepts either the token or the full link. */
export function QrDialog({ guest, onClose }: { guest: Guest | null; onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <Dialog open={!!guest} onOpenChange={(o) => !o && onClose()}>
      {guest && (
        <DialogContent title={guest.name} description={t('inv.guestsScanned')} className="text-center">
          <div className="mx-auto w-fit rounded-(--radius-card) bg-white p-4 ring-1 ring-line"><QRCodeSVG value={tokenFor(guest)} size={200} marginSize={0} fgColor="#343C35" /></div>
          <p className="mt-3 break-all text-xs text-ink-soft" dir="ltr">{linkFor(guest)}</p>
        </DialogContent>
      )}
    </Dialog>
  );
}
