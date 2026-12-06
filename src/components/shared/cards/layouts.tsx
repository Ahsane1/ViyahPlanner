import type { CSSProperties, ReactNode } from 'react';
import { Ornament } from '../Ornament';
import { Rose, Seal, Spray, Sprig, tornPolygon } from './decor';
import { headerArabic, nameFonts, type CardStyleId } from '@/lib/cardStyles';
import { cn } from '@/lib/utils';
import type { CardModel } from './useCardModel';

/** Type sizes scale with the card's own width (container query units), so a thumbnail, the preview and the guest page agree. */
const BODY: CSSProperties = { fontSize: 'clamp(0.875rem, 3.8cqw, 1.1rem)' };
const SMALL: CSSProperties = { fontSize: 'clamp(0.72rem, 2.9cqw, 0.86rem)' };
const NAME = (modern: boolean): CSSProperties => ({ fontSize: modern ? 'clamp(1.4rem, 7.5cqw, 2.8rem)' : 'clamp(2rem, 12cqw, 4.6rem)', lineHeight: 1.05 });

const accentRule = (m: CardModel, w = '24cqw') => <div aria-hidden className="mx-auto my-[4cqw] h-px" style={{ width: w, background: m.p.accent }} />;

function Greeting({ m }: { m: CardModel }) {
  return m.guestName ? <p style={{ ...BODY, opacity: 0.85 }} className="mb-[3cqw]">{m.t('rsvp.dear', { name: m.guestName })}</p> : null;
}

function Opening({ m }: { m: CardModel }) {
  if (m.d.header === 'none') return null;
  return (
    <div className="mb-[4cqw]">
      <p lang="ar" dir="rtl" className="leading-relaxed" style={{ fontFamily: 'var(--font-urdu-ui)', fontSize: 'clamp(1.3rem, 7cqw, 2rem)' }}>{headerArabic[m.d.header]}</p>
      <p className="mx-auto mt-[1.5cqw] max-w-[40ch]" style={{ ...SMALL, opacity: 0.8 }}>{m.t(`cs.tr.${m.d.header}`)}</p>
    </div>
  );
}

function Names({ m }: { m: CardModel }) {
  const style = { ...nameFonts[m.d.font], ...NAME(m.d.font === 'modern') };
  return (
    <div>
      <h2 style={style}>{m.bride}</h2>
      <p aria-hidden className="my-[1cqw] italic" style={{ color: m.p.accent, fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 8cqw, 2.8rem)', lineHeight: 1 }}>&amp;</p>
      <h2 style={style}>{m.groom}</h2>
    </div>
  );
}

function Message({ m }: { m: CardModel }) {
  return <p className="mx-auto max-w-[34ch] leading-relaxed" style={{ ...BODY, opacity: 0.88 }}>{m.message}</p>;
}

/** Weekday | day and month | year, with the time and venue underneath. */
function Details({ m }: { m: CardModel }) {
  if (!m.d.showDetails || !m.date) return null;
  const { weekday, day, month, year, time } = m.date;
  const bar = <span aria-hidden className="w-px self-stretch" style={{ background: m.p.accent }} />;
  return (
    <div className="mt-[5cqw]" style={BODY}>
      <div className="flex items-center justify-center gap-[3cqw]">
        <span>{weekday}</span>{bar}
        <span className="text-center leading-tight"><b className="block font-display font-semibold leading-none" style={{ fontSize: '2.1em' }}>{day}</b><span>{month}</span></span>{bar}
        <span>{year}</span>
      </div>
      {time && <p className="mt-[2.5cqw]">{time}</p>}
      {m.venue && <p className="mx-auto mt-[1.5cqw] max-w-[30ch] leading-snug" style={{ opacity: 0.9 }}>{m.venue}</p>}
    </div>
  );
}

function Reply({ m }: { m: CardModel }) {
  return m.reply ? <p className="mt-[5cqw] font-medium" style={SMALL}>{m.reply}</p> : null;
}

function SealMark({ m, className, on }: { m: CardModel; className?: string; on: string }) {
  if (!m.d.monogram) return null;
  return <Seal initials={m.initials} wax={m.p.accent} ink={on} className={cn('w-[clamp(3.2rem,14cqw,4.6rem)]', className)} />;
}

function Body({ m }: { m: CardModel }) {
  return (
    <>
      <Greeting m={m} />
      <Opening m={m} />
      <p className="uppercase tracking-[0.22em] rtl:tracking-normal" style={{ ...SMALL, opacity: 0.8 }}>{m.t('cs.together')}</p>
      <div className="mt-[3cqw]"><Names m={m} /></div>
      {accentRule(m)}
      <Message m={m} />
      <Details m={m} />
      <Reply m={m} />
    </>
  );
}

/* ---------- 1. Classic: full colour card, double rule, jali lattice ---------- */
function Classic({ m }: { m: CardModel }) {
  return (
    <div className="relative overflow-hidden rounded-(--radius-card) p-[3cqw] shadow-lift" style={{ background: m.p.bg, color: m.p.onBg }}>
      {m.d.ornament && <Ornament className="absolute inset-0 opacity-[0.09]" color={m.p.onBg} />}
      <div className="relative rounded-[3px] border px-[7cqw] py-[11cqw] text-center" style={{ borderColor: m.p.accent }}>
        <div aria-hidden className="pointer-events-none absolute inset-[1.2cqw] rounded-[2px] border opacity-40" style={{ borderColor: m.p.accent }} />
        <div className="relative"><Body m={m} /><div className="mt-[6cqw] flex justify-center"><SealMark m={m} on={m.p.bg} /></div></div>
      </div>
    </div>
  );
}

/* ---------- 2. Handmade paper: torn ivory sheet, gold deckle edge, sprigs, wax seal ---------- */
const GOLD_EDGE = tornPolygon(7, 2.6);
const PAPER_EDGE = tornPolygon(23, 1.7);

function Paper({ m }: { m: CardModel }) {
  const sprig = (cls: string) => m.d.ornament && <Sprig leaf="var(--color-sage-500)" gold={m.p.accent} className={cn('pointer-events-none absolute top-[18cqw] w-[13cqw]', cls)} />;
  return (
    <div className="relative rounded-(--radius-card) p-[6cqw] pb-[10cqw] shadow-lift" style={{ background: m.p.bg }}>
      <div aria-hidden className="pointer-events-none absolute inset-[2.4cqw] border" style={{ borderColor: m.p.accent, opacity: 0.8 }} />
      <div className="relative" style={{ filter: 'drop-shadow(0 6px 10px color-mix(in srgb, var(--color-ink) 28%, transparent))' }}>
        <div aria-hidden className="absolute inset-0" style={{ background: m.p.accent, clipPath: GOLD_EDGE }} />
        <div className="relative m-[1.1cqw] px-[12cqw] pb-[14cqw] pt-[12cqw] text-center" style={{ background: m.p.paper, color: m.p.text, clipPath: PAPER_EDGE }}>
          <Body m={m} />
        </div>
      </div>
      {sprig('start-[0.5cqw] -rotate-6')}
      {sprig('end-[0.5cqw] rotate-6 -scale-x-100')}
      <SealMark m={m} on={m.p.paper} className="absolute bottom-[2.5cqw] start-1/2 -translate-x-1/2 drop-shadow-md rtl:translate-x-1/2" />
    </div>
  );
}

/* ---------- 3. Pearl frame: cartouche with a beaded gold edge, roses and eucalyptus ---------- */
const CARTOUCHE = 'M62 24 Q150 -4 238 24 Q270 52 268 112 Q298 220 268 328 Q270 388 238 416 Q150 444 62 416 Q30 388 32 328 Q2 220 32 112 Q30 52 62 24 Z';

function Pearl({ m }: { m: CardModel }) {
  const fx = { vectorEffect: 'non-scaling-stroke' as const };
  const rose = (cls: string, v: 'a' | 'b') => (
    <Rose
      className={cn('pointer-events-none absolute w-[27cqw]', cls)}
      outer={v === 'a' ? 'var(--color-paper)' : 'var(--color-pearl-300)'} mid={v === 'a' ? 'var(--color-pearl-300)' : 'var(--color-rose-100)'}
      heart={v === 'a' ? 'var(--color-rose-400)' : 'var(--color-rose-400)'} line="var(--color-rose-400)"
    />
  );
  return (
    <div className="relative overflow-hidden rounded-(--radius-card) p-[6cqw] shadow-lift" style={{ background: m.p.bg, color: m.p.text }}>
      <div className="relative" style={{ aspectRatio: '300 / 440' }}>
        <svg aria-hidden viewBox="0 0 300 440" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <path d={CARTOUCHE} fill={m.p.paper} stroke={m.p.accent} strokeWidth="3" {...fx} />
          <path d={CARTOUCHE} fill="none" stroke={m.p.accent} strokeOpacity="0.9" strokeWidth="4.5" strokeDasharray="0.1 9" strokeLinecap="round" transform="translate(150 220) scale(0.93) translate(-150 -220)" {...fx} />
          <rect x="6" y="6" width="288" height="428" fill="none" stroke={m.p.accent} strokeWidth="1.2" strokeOpacity="0.75" {...fx} />
        </svg>
        {m.d.ornament && (
          <>
            <Spray leaf="var(--color-mist-500)" light="var(--color-mist-300)" className="pointer-events-none absolute -end-[5cqw] top-[2cqw] w-[34cqw] opacity-95" />
            <Spray leaf="var(--color-mist-500)" light="var(--color-mist-300)" className="pointer-events-none absolute -start-[6cqw] bottom-[2cqw] w-[34cqw] rotate-180 opacity-95" />
            {rose('-end-[7cqw] -top-[3cqw]', 'a')}
            {rose('-start-[8cqw] -bottom-[3cqw]', 'b')}
          </>
        )}
        <div className="relative flex min-h-full flex-col items-center justify-center px-[17cqw] py-[19cqw] text-center">
          <Greeting m={m} />
          <p style={{ ...BODY, letterSpacing: '0.04em' }}>{m.t('cs.youreInvited')}</p>
          <div className="mt-[3cqw]"><Opening m={m} /></div>
          <Names m={m} />
          <div className="mt-[3cqw]" />
          <Message m={m} />
          <Details m={m} />
          <p className="mt-[4cqw] italic" style={{ ...BODY, fontFamily: 'var(--font-display)' }}>{m.t('cs.reception')}</p>
          <Reply m={m} />
          <div className="mt-[4cqw]"><SealMark m={m} on={m.p.paper} /></div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. Arch: window-shaped sheet on a coloured mat ---------- */
function Arch({ m }: { m: CardModel }) {
  return (
    <div className="relative overflow-hidden rounded-(--radius-card) px-[7cqw] pb-[7cqw] pt-[7cqw] shadow-lift" style={{ background: m.p.bg }}>
      <div className="relative rounded-t-[999px] border-2 px-[9cqw] pb-[12cqw] pt-[26cqw] text-center" style={{ background: m.p.paper, color: m.p.text, borderColor: m.p.accent }}>
        <div aria-hidden className="pointer-events-none absolute inset-[2cqw] rounded-t-[999px] border opacity-50" style={{ borderColor: m.p.accent }} />
        {m.d.ornament && (
          <>
            <Sprig leaf="var(--color-sage-500)" gold={m.p.accent} className="pointer-events-none absolute bottom-[3cqw] start-[2cqw] w-[11cqw] -rotate-12 opacity-90" />
            <Sprig leaf="var(--color-sage-500)" gold={m.p.accent} className="pointer-events-none absolute bottom-[3cqw] end-[2cqw] w-[11cqw] rotate-12 -scale-x-100 opacity-90" />
          </>
        )}
        <div className="relative"><Body m={m} /><div className="mt-[6cqw] flex justify-center"><SealMark m={m} on={m.p.paper} /></div></div>
      </div>
    </div>
  );
}

/* ---------- 5. Minimal: thin rule, lots of air ---------- */
function Minimal({ m }: { m: CardModel }) {
  return (
    <div className="rounded-(--radius-card) p-[4cqw] shadow-lift" style={{ background: m.p.bg }}>
      <div className="border px-[9cqw] py-[12cqw] text-center" style={{ background: m.p.paper, color: m.p.text, borderColor: m.p.accent }}>
        {m.d.monogram && <p className="mb-[5cqw] tracking-[0.4em]" style={{ ...SMALL, color: m.p.text, opacity: 0.75 }}>{m.initials.replace('/', ' · ')}</p>}
        <Body m={m} />
      </div>
    </div>
  );
}

export const cardLayouts: Record<CardStyleId, (p: { m: CardModel }) => ReactNode> = { classic: Classic, paper: Paper, pearl: Pearl, arch: Arch, minimal: Minimal };