import { useState } from 'react';
import { Scanner, setZXingModuleOverrides } from '@yudiel/react-qr-scanner';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, Button, inputCls } from '@/components/ui';

// Serve the decoder from our own origin so check-in works on poor venue Wi-Fi (default is a CDN download).
setZXingModuleOverrides({ locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? '/wasm/zxing_reader.wasm' : prefix + path) });

/** Camera scanner with a manual fallback, because cameras fail (permissions, HTTP, no device). Lazy-loaded by the check-in page. */
export default function ScanDialog({ open, onOpenChange, onCode, error }: { open: boolean; onOpenChange: (v: boolean) => void; onCode: (raw: string) => void; error?: string }) {
  const { t } = useTranslation();
  const [manual, setManual] = useState('');
  const [camErr, setCamErr] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('chk.scanTitle')} description={t('chk.scanHint')}>
        {!camErr ? (
          <div className="overflow-hidden rounded-(--radius-card) bg-ink">
            <Scanner onScan={(codes) => codes[0]?.rawValue && onCode(codes[0].rawValue)} onError={() => setCamErr(true)} sound={false} />
          </div>
        ) : (
          <p className="rounded-(--radius-control) bg-gold-100 px-3 py-2 text-sm text-gold-700">{t('chk.camera')}</p>
        )}
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (manual.trim()) onCode(manual); }}>
          <input dir="ltr" value={manual} onChange={(e) => setManual(e.target.value)} placeholder={t('chk.manual')} aria-label={t('chk.manual')} className={inputCls} />
          <Button type="submit">{t('chk.find')}</Button>
        </form>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-terracotta-600">{error}</p>}
      </DialogContent>
    </Dialog>
  );
}
