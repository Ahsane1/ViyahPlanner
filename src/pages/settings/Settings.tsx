import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DownloadSimple, ArrowCounterClockwise, Lock } from '@phosphor-icons/react';
import { Button, ChoiceChip, ConfirmDialog, Field, Switch, inputCls, toast } from '@/components/ui';
import { useUi } from '@/stores/uiStore';
import { useWedding } from '@/stores/weddingStore';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useSession } from '@/stores/sessionStore';
import { exportGuests, exportVendorSheet } from '@/lib/csv';
import { resetDemo } from '@/lib/resetDemo';
import type { Language } from '@/types';

function Section({ id, title, body, children }: { id: string; title: string; body?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-line py-10 first:border-t-0 first:pt-0 md:grid-cols-[14rem_1fr] md:gap-12">
      <div>
        <h2 id={id} className="text-3xl">{title}</h2>
        {body && <p className="mt-1 text-sm text-ink-soft">{body}</p>}
      </div>
      <div className="max-w-xl space-y-5">{children}</div>
    </section>
  );
}

export default function Settings() {
  const { t } = useTranslation();
  const { language, setLanguage, textSize, setTextSize, simulateLive, setSimulateLive, feedback, setFeedback } = useUi();
  const w = useWedding();
  const guests = useGuests((s) => s.guests);
  const events = useEvents((s) => s.events);
  const { can, user } = useSession();
  const canEdit = can('settings');
  const isOwner = user.role === 'owner';
  const [resetting, setResetting] = useState(false);

  return (
    <div>
      <p className="eyebrow">{t('nav.settings')}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{t('set.title')}</h1>
      <div className="gold-rule my-6 max-w-md" />

      <Section id="s-wedding" title={t('set.wedding')} body={t('set.weddingBody')}>
        {!canEdit && <p className="flex items-center gap-2 rounded-(--radius-control) bg-gold-100 px-3 py-2 text-sm text-gold-700"><Lock size={16} weight="bold" />{t('set.noEdit')}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('inv.bride')} htmlFor="s-bride"><input id="s-bride" disabled={!canEdit} className={inputCls} value={w.bride} onChange={(e) => w.update({ bride: e.target.value })} /></Field>
          <Field label={t('inv.groom')} htmlFor="s-groom"><input id="s-groom" disabled={!canEdit} className={inputCls} value={w.groom} onChange={(e) => w.update({ groom: e.target.value })} /></Field>
        </div>
        <Field label={t('inv.deadline')} htmlFor="s-dead"><input id="s-dead" type="date" dir="ltr" disabled={!canEdit} className={`${inputCls} max-w-48`} value={w.deadline} onChange={(e) => w.update({ deadline: e.target.value })} /></Field>
        <p className="text-xs text-ink-soft">{t('inv.autosave')} {t('set.cardNote')}</p>
      </Section>

      <Section id="s-display" title={t('set.display')} body={t('set.displayBody')}>
        <Field label={t('common.language')}>
          <div className="flex flex-wrap gap-2">
            {([['en', 'English'], ['ur', 'اردو']] as [Language, string][]).map(([code, label]) => (
              <ChoiceChip key={code} type="radio" name="lang" checked={language === code} onChange={() => setLanguage(code)}>{label}</ChoiceChip>
            ))}
          </div>
        </Field>
        <Field label={t('set.textSize')}>
          <div className="flex flex-wrap gap-2">
            {(['standard', 'large'] as const).map((s) => <ChoiceChip key={s} type="radio" name="size" checked={textSize === s} onChange={() => setTextSize(s)}>{t(`set.size_${s}`)}</ChoiceChip>)}
          </div>
          <p className="mt-2 text-xs text-ink-soft">{t('set.textSizeNote')}</p>
        </Field>
      </Section>

      <Section id="s-live" title={t('set.live')} body={t('set.liveBody')}>
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="font-medium">{t('set.simulate')}</p>
            <p className="mt-0.5 text-sm text-ink-soft">{t('set.simulateBody')}</p>
          </div>
          <Switch checked={simulateLive} onChange={setSimulateLive} label={t('set.simulate')} />
        </div>
      </Section>

      <Section id="s-feedback" title={t('set.feedback')} body={t('set.feedbackBody')}>
        <div className="flex items-start justify-between gap-6">
          <p className="font-medium">{t('set.feedbackLabel')}</p>
          <Switch checked={feedback} onChange={setFeedback} label={t('set.feedbackLabel')} />
        </div>
      </Section>

      <Section id="s-data" title={t('set.data')} body={t('set.dataBody')}>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { exportGuests(guests, events); toast.success(t('toast.saved')); }}><DownloadSimple size={16} />{t('guests.export')}</Button>
          <Button variant="secondary" onClick={() => { exportVendorSheet(events, guests); toast.success(t('toast.saved')); }}><DownloadSimple size={16} />{t('ev.exportSheet')}</Button>
        </div>
        <div className="border-t border-line pt-5">
          <p className="font-medium">{t('set.reset')}</p>
          <p className="mt-0.5 text-sm text-ink-soft">{t('set.resetBody')}</p>
          <Button variant="danger" className="mt-3" disabled={!isOwner} title={isOwner ? undefined : t('common.ownersOnly')} onClick={() => setResetting(true)}><ArrowCounterClockwise size={16} />{t('set.resetAction')}</Button>
          {!isOwner && <p className="mt-2 text-xs text-ink-soft">{t('common.ownersOnly')}</p>}
        </div>
      </Section>

      <ConfirmDialog open={resetting} onOpenChange={setResetting} title={t('set.resetTitle')} description={t('set.resetConfirm')} confirmLabel={t('set.resetAction')} onConfirm={() => { resetDemo(); toast.success(t('set.resetDone')); }} />
    </div>
  );
}
