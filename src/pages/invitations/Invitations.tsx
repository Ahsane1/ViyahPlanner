import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as Tabs from '@radix-ui/react-tabs';
import { Link as LinkIcon, QrCode, ArrowSquareOut, WhatsappLogo, Check, BellRinging } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { Printer } from '@phosphor-icons/react';
import { useActivity } from '@/stores/activityStore';
import { Button, Field, ChoiceChip, inputCls, toast } from '@/components/ui';
import { InvitationCard } from '@/components/shared/InvitationCard';
import { QrDialog } from '@/components/shared/QrDialog';
import { useWedding } from '@/stores/weddingStore';
import { useGuests } from '@/stores/guestStore';
import { useEvents } from '@/stores/eventStore';
import { useSession } from '@/stores/sessionStore';
import { useUi } from '@/stores/uiStore';
import { linkFor, tokenFor, waShare } from '@/lib/invite';
import { eventLabel } from '@/lib/events';
import { formatDate, timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CardTheme, Guest } from '@/types';

const tab = 'border-b-2 border-transparent px-1 pb-3 text-sm text-ink-soft transition-colors data-[state=active]:border-gold-500 data-[state=active]:text-ink hover:text-ink';

function DesignTab() {
  const { t } = useTranslation();
  const w = useWedding();
  const can = useSession((s) => s.can)('settings');
  const dis = !can;
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-5">
        {dis && <p className="rounded-(--radius-control) bg-gold-100 px-3 py-2 text-sm text-gold-700">{t('inv.ownerOnly')}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('inv.bride')} htmlFor="w-bride"><input id="w-bride" disabled={dis} className={inputCls} value={w.bride} onChange={(e) => w.update({ bride: e.target.value })} /></Field>
          <Field label={t('inv.groom')} htmlFor="w-groom"><input id="w-groom" disabled={dis} className={inputCls} value={w.groom} onChange={(e) => w.update({ groom: e.target.value })} /></Field>
        </div>
        <Field label={t('inv.messageEn')} htmlFor="w-en"><textarea id="w-en" rows={3} disabled={dis} className={cn(inputCls, 'h-auto py-2')} value={w.message.en} onChange={(e) => w.update({ message: { ...w.message, en: e.target.value } })} /></Field>
        <Field label={t('inv.messageUr')} htmlFor="w-ur"><textarea id="w-ur" rows={3} dir="rtl" disabled={dis} className={cn(inputCls, 'h-auto py-2')} value={w.message.ur} onChange={(e) => w.update({ message: { ...w.message, ur: e.target.value } })} /></Field>
        <Field label={t('inv.deadline')} htmlFor="w-dead"><input id="w-dead" type="date" dir="ltr" disabled={dis} className={cn(inputCls, 'max-w-48')} value={w.deadline} onChange={(e) => w.update({ deadline: e.target.value })} /></Field>
        <Field label={t('inv.theme')}>
          <div className="flex flex-wrap gap-2">
            {(['sage', 'blush', 'ink'] as CardTheme[]).map((x) => (
              <ChoiceChip key={x} type="radio" name="theme" checked={w.theme === x} onChange={() => !dis && w.update({ theme: x })}>
                {t(`inv.theme${x[0].toUpperCase()}${x.slice(1)}`)}
              </ChoiceChip>
            ))}
          </div>
        </Field>
        <p className="text-xs text-ink-soft">{t('inv.autosave')}</p>
      </div>
      <div>
        <p className="eyebrow mb-3 !font-sans">{t('inv.preview')}</p>
        <InvitationCard guestName="Nasir Ahmed Chaudhry" compact />
      </div>
    </div>
  );
}

function LinksTab() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { guests, stamp } = useGuests();
  const message = useWedding((s) => s.message);
  const [unsentOnly, setUnsentOnly] = useState(false);
  const [limit, setLimit] = useState(15);
  const [qr, setQr] = useState<Guest | null>(null);

  const list = useMemo(() => guests.filter((g) => !unsentOnly || !g.sentAt), [guests, unsentOnly]);
  const sent = guests.filter((g) => g.sentAt).length;

  const copy = async (g: Guest) => { await navigator.clipboard?.writeText(linkFor(g)); toast.success(t('inv.copied')); };
  const share = (g: Guest) => {
    const text = t('inv.inviteMsg', { name: g.name, message: message[lang], link: linkFor(g) });
    window.open(waShare(g.phone, text), '_blank', 'noopener');
    stamp(g.id, 'sentAt');
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{t('inv.sentCount', { sent, total: guests.length })}</p>
        <div className="flex gap-2">
          <ChoiceChip checked={!unsentOnly} type="radio" name="f" onChange={() => setUnsentOnly(false)}>{t('inv.all')}</ChoiceChip>
          <ChoiceChip checked={unsentOnly} type="radio" name="f" onChange={() => setUnsentOnly(true)}>{t('inv.unsent')}</ChoiceChip>
        </div>
      </div>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {list.slice(0, limit).map((g) => (
          <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{g.name}</p>
              <p className="text-xs text-ink-soft" dir="ltr">{g.phone || t('inv.noPhone')}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', g.sentAt ? 'bg-sage-100 text-sage-700' : 'bg-gold-100 text-gold-700')}>
                {g.sentAt && <Check size={12} weight="bold" />}{g.sentAt ? t('inv.sent') : t('inv.notSent')}
              </span>
              <Button size="icon" variant="ghost" aria-label={t('inv.copy')} title={t('inv.copy')} onClick={() => copy(g)}><LinkIcon size={18} /></Button>
              <Button size="icon" variant="ghost" aria-label={t('inv.qr')} title={t('inv.qr')} onClick={() => setQr(g)}><QrCode size={18} /></Button>
              <a href={`/rsvp/${tokenFor(g)}`} target="_blank" rel="noreferrer" aria-label={t('inv.open')} title={t('inv.open')} className="grid h-10 w-10 place-items-center rounded-(--radius-control) hover:bg-sage-100"><ArrowSquareOut size={18} /></a>
              <Button size="sm" onClick={() => share(g)}><WhatsappLogo size={16} />{t('inv.whatsapp')}</Button>
            </div>
          </li>
        ))}
      </ul>
      {limit < list.length && <Button className="mt-4" variant="secondary" onClick={() => setLimit(limit + 15)}>{t('inv.showMore')}</Button>}
      <QrDialog guest={qr} onClose={() => setQr(null)} />
    </div>
  );
}

function RemindersTab() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { guests, stamp } = useGuests();
  const events = useEvents((s) => s.events);
  const deadline = useWedding((s) => s.deadline);

  const waiting = useMemo(
    () => guests.map((g) => ({ g, pend: g.invites.filter((i) => i.status === 'pending') })).filter((x) => x.pend.length).sort((a, b) => b.pend.length - a.pend.length),
    [guests],
  );

  const remind = (g: Guest) => {
    const text = t('inv.remindMsg', { name: g.name, date: formatDate(deadline, lang, { day: 'numeric', month: 'long' }), link: linkFor(g) });
    window.open(waShare(g.phone, text), '_blank', 'noopener');
    stamp(g.id, 'remindedAt');
  };

  const history = useActivity((s) => s.items).filter((a) => a.action === 'reminded').slice(0, 8);
  const historyList = history.length > 0 && (
    <section className="mt-10">
      <h2 className="text-2xl">{t('inv.history')}</h2>
      <ul className="mt-2 divide-y divide-line border-y border-line text-sm">
        {history.map((a) => <li key={a.id} className="flex justify-between gap-3 py-2.5"><span>{t('inv.historyRow', { actor: a.actor, name: a.target })}</span><span className="text-ink-soft">{timeAgo(a.at, lang)}</span></li>)}
      </ul>
    </section>
  );

  if (!waiting.length) return <div><p className="py-8 text-sage-700">{t('inv.noPending')}</p>{historyList}</div>;
  return (
    <div>
      <p className="max-w-prose text-sm text-ink-soft">{t('inv.remBody')}</p>
      <p className="mt-2 font-medium">{t('inv.replied', { count: waiting.length })}</p>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {waiting.slice(0, 30).map(({ g, pend }) => (
          <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{g.name}</p>
              <p className="text-xs text-ink-soft">{t('inv.waiting', { events: pend.map((i) => { const e = events.find((x) => x.id === i.eventId); return e ? eventLabel(e, t) : ''; }).join(', ') })}</p>
            </div>
            <div className="flex items-center gap-3">
              {g.remindedAt && <span className="text-xs text-ink-soft">{t('inv.remindedAgo', { when: timeAgo(g.remindedAt, lang) })}</span>}
              <Button size="sm" variant="secondary" onClick={() => remind(g)}><BellRinging size={16} />{t('inv.remind')}</Button>
            </div>
          </li>
        ))}
      </ul>
      {historyList}
    </div>
  );
}

export default function Invitations() {
  const { t } = useTranslation();
  return (
    <div>
      <p className="eyebrow">{t('nav.invitations')}</p>
      <h1 className="mt-1 text-4xl">{t('inv.title')}</h1>
      <p className="mt-1 text-sm text-ink-soft">{t('inv.sub')}</p>
      <Link to="/app/invitations/print" className="mt-3 inline-flex h-10 items-center gap-2 rounded-(--radius-control) border border-ink/25 px-4 text-sm font-medium hover:border-ink hover:bg-paper"><Printer size={16} />{t('iprint.open')}</Link>
      <div className="gold-rule my-6" />
      <Tabs.Root defaultValue="design">
        <Tabs.List className="mb-7 flex gap-6 border-b border-line" aria-label={t('inv.title')}>
          <Tabs.Trigger value="design" className={tab}>{t('inv.design')}</Tabs.Trigger>
          <Tabs.Trigger value="links" className={tab}>{t('inv.links')}</Tabs.Trigger>
          <Tabs.Trigger value="reminders" className={tab}>{t('inv.reminders')}</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="design"><DesignTab /></Tabs.Content>
        <Tabs.Content value="links"><LinksTab /></Tabs.Content>
        <Tabs.Content value="reminders"><RemindersTab /></Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
