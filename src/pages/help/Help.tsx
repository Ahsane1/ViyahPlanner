import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { CaretDown, MagnifyingGlass, PaperPlaneTilt, Trash, UsersThree, CalendarBlank, EnvelopeSimple, Table, QrCode, ShieldCheck, CheckCircle } from '@phosphor-icons/react';
import { Button, ConfirmDialog, Field, ChoiceChip, inputCls, toast } from '@/components/ui';
import { useHelp, type HelpCategory } from '@/stores/helpStore';
import { useUi } from '@/stores/uiStore';
import { formatDate } from '@/lib/format';

const CATS: HelpCategory[] = ['bug', 'design', 'content', 'other'];
const TOPICS = [
  { key: 'guests', Icon: UsersThree, to: '/app/guests' }, { key: 'events', Icon: CalendarBlank, to: '/app/events' },
  { key: 'invitations', Icon: EnvelopeSimple, to: '/app/invitations' }, { key: 'seating', Icon: Table, to: '/app/seating' },
  { key: 'checkin', Icon: QrCode, to: '/checkin' }, { key: 'team', Icon: ShieldCheck, to: '/app/team' },
] as const;
const body = { events: 'guests', invitations: 'rsvp', checkin: 'checkin', guests: 'guests', seating: 'seating', team: 'team' } as const;

export default function Help() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { tickets, submit, withdraw } = useHelp();
  const [q, setQ] = useState('');
  const [sentId, setSentId] = useState<string | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);

  const faqs = useMemo(() => [1, 2, 3, 4, 5, 6].map((n) => ({ n, q: t(`help.q${n}`), a: t(`help.a${n}`) })).filter((f) => !q.trim() || `${f.q} ${f.a}`.toLowerCase().includes(q.trim().toLowerCase())), [q, t]);

  const schema = useMemo(() => z.object({
    name: z.string().trim().min(2, t('help.errName')),
    email: z.string().trim().refine((v) => v === '' || /^\S+@\S+\.\S+$/.test(v), t('help.errEmail')),
    category: z.enum(['bug', 'design', 'content', 'other']),
    message: z.string().trim().min(10, t('help.errMsg')),
  }), [t]);
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', category: 'bug', message: '' } });
  const category = watch('category');

  const onSubmit = handleSubmit((v) => { const id = submit(v); setSentId(id); reset(); toast.success(t('help.sent', { id })); });
  const removing = tickets.find((x) => x.id === removeId);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="eyebrow">{t('nav.help')}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{t('help.title')}</h1>
      <p className="mt-2 max-w-xl text-ink-soft">{t('help.sub')}</p>
      <div className="diamond-rule my-8" aria-hidden />

      <section aria-labelledby="learn">
        <h2 id="learn" className="text-3xl">{t('help.learn')}</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map(({ key, Icon, to }) => (
            <li key={key}>
              <Link to={to} className="group flex h-full gap-3 rounded-(--radius-card) border border-line bg-paper p-4 transition hover:-translate-y-0.5 hover:border-gold-500 hover:shadow-soft">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage-100 text-sage-700 ring-1 ring-gold-500/40"><Icon size={22} weight="light" /></span>
                <span><span className="block font-medium">{t(`nav.${key}`)}</span><span className="mt-0.5 block text-sm text-ink-soft">{t(`landing.f.${body[key]}.body`)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="faq" className="text-3xl">{t('help.faq')}</h2>
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">{t('help.searchPh')}</span>
            <MagnifyingGlass size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-soft" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('help.searchPh')} className={`${inputCls} ps-10`} />
          </label>
        </div>
        <div className="mt-4 divide-y divide-line rounded-(--radius-card) border border-line bg-paper">
          {faqs.length === 0 && <p className="p-5 text-sm text-ink-soft">{t('help.noMatch')}</p>}
          {faqs.map((f) => (
            <details key={f.n} className="group p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                {f.q}<CaretDown size={16} className="shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-sm text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="contact" className="mt-14 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <form onSubmit={onSubmit} noValidate className="surface-ornate space-y-4 rounded-(--radius-card) border border-line bg-paper p-6 shadow-soft">
          <div><h2 id="contact" className="text-3xl">{t('help.contact')}</h2><p className="mt-1 text-sm text-ink-soft">{t('help.contactSub')}</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('help.name')} error={errors.name?.message} htmlFor="h-name"><input id="h-name" autoComplete="name" className={inputCls} {...register('name')} /></Field>
            <Field label={t('help.email')} error={errors.email?.message} htmlFor="h-email"><input id="h-email" type="email" autoComplete="email" dir="ltr" className={inputCls} {...register('email')} /></Field>
          </div>
          <fieldset><legend className="mb-1.5 text-sm font-medium">{t('help.category')}</legend>
            <div className="flex flex-wrap gap-2">{CATS.map((c) => <ChoiceChip key={c} type="radio" name="h-cat" checked={category === c} onChange={() => setValue('category', c)}>{t(`help.cat.${c}`)}</ChoiceChip>)}</div>
          </fieldset>
          <Field label={t('help.message')} error={errors.message?.message} htmlFor="h-msg"><textarea id="h-msg" rows={5} placeholder={t('help.msgPh')} className={`${inputCls} h-auto py-2.5`} {...register('message')} /></Field>
          {sentId && <p role="status" className="flex items-center gap-2 rounded-(--radius-control) bg-sage-100 px-3 py-2 text-sm text-sage-700"><CheckCircle size={18} weight="fill" />{t('help.sent', { id: sentId })}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-ink-soft">{t('help.local')}</p><Button type="submit"><PaperPlaneTilt size={16} />{t('help.send')}</Button></div>
        </form>

        <div>
          <h2 className="text-3xl">{t('help.yours')}</h2>
          {tickets.length === 0 ? <p className="mt-3 text-sm text-ink-soft">{t('help.none')}</p> : (
            <ul className="mt-4 space-y-3">
              {tickets.map((x) => (
                <li key={x.id} className="rounded-(--radius-card) border border-line bg-paper p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-soft"><span dir="ltr" className="font-semibold text-ink">{x.id}</span><span>{formatDate(x.createdAt, lang)}</span></div>
                  <p className="mt-1 text-sm font-medium">{t(`help.cat.${x.category}`)}</p>
                  <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{x.message}</p>
                  <div className="mt-2 flex items-center justify-between"><span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700"><CheckCircle size={13} weight="bold" />{t('help.status')}</span>
                    <Button variant="ghost" size="sm" onClick={() => setRemoveId(x.id)}><Trash size={14} />{t('help.withdraw')}</Button></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <ConfirmDialog open={!!removing} onOpenChange={(o) => !o && setRemoveId(null)} title={t('help.withdrawTitle')} description={t('help.withdrawBody')} confirmLabel={t('help.withdraw')} onConfirm={() => { if (removing) { withdraw(removing.id); toast(t('help.withdrawn')); } }} />
    </div>
  );
}
