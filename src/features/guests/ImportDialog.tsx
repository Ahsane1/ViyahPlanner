import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UploadSimple } from '@phosphor-icons/react';
import { Dialog, DialogContent, Button, inputCls, toast } from '@/components/ui';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useSession } from '@/stores/sessionStore';
import { parseImport, SAMPLE_CSV } from '@/lib/csv';
import { findDuplicates } from '@/lib/duplicates';
import type { Guest } from '@/types';

export function ImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useTranslation();
  const { guests, addMany } = useGuests();
  const events = useEvents((s) => s.events);
  const actor = useSession((s) => s.user.name);
  const [text, setText] = useState('');
  const file = useRef<HTMLInputElement>(null);

  const result = useMemo(() => {
    if (!text.trim()) return { ready: [] as Guest[], dup: 0, bad: 0 };
    const ready: Guest[] = [];
    let dup = 0, bad = 0;
    parseImport(text).forEach((r, i) => {
      if (r.error) return void bad++;
      const g: Guest = {
        id: `g-imp-${Date.now().toString(36)}-${i}`, name: r.name, household: r.household, phone: r.phone, side: r.side, tags: r.tags,
        invites: (r.eventKinds.length ? events.filter((e) => r.eventKinds.includes(e.kind)) : events).map((e) => ({ eventId: e.id, status: 'pending' as const, adults: 1, children: 0 })),
        addedBy: actor, createdAt: new Date().toISOString(),
      };
      if (findDuplicates(g, [...guests, ...ready]).length) return void dup++;
      ready.push(g);
    });
    return { ready, dup, bad };
  }, [text, guests, events, actor]);

  const close = (v: boolean) => { if (!v) setText(''); onOpenChange(v); };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent title={t('import.title')} description={t('import.body')} className="w-[min(94vw,36rem)]">
        <div className="mb-3 flex flex-wrap gap-2">
          <input ref={file} type="file" accept=".csv,text/csv" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); }} />
          <Button variant="secondary" size="sm" onClick={() => file.current?.click()}><UploadSimple size={16} />{t('import.choose')}</Button>
          <Button variant="ghost" size="sm" onClick={() => setText(SAMPLE_CSV)}>{t('import.sample')}</Button>
        </div>
        <textarea dir="ltr" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('import.paste')} rows={7} aria-label={t('import.paste')} className={`${inputCls} h-auto py-2 font-mono text-xs`} />
        {text.trim() && (
          <ul className="mt-3 space-y-0.5 text-sm">
            <li className="font-medium text-sage-700">{t('import.ready', { count: result.ready.length })}</li>
            {result.dup > 0 && <li className="text-gold-700">{t('import.dup', { count: result.dup })}</li>}
            {result.bad > 0 && <li className="text-terracotta-600">{t('import.bad', { count: result.bad })}</li>}
          </ul>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => close(false)}>{t('common.cancel')}</Button>
          <Button disabled={!result.ready.length} onClick={() => { addMany(result.ready); toast.success(t('import.imported', { count: result.ready.length })); close(false); }}>
            {t('import.run', { count: result.ready.length })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
