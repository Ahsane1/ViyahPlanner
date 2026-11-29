import { lazy, Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BellRinging, EnvelopeSimple, QrCode, ShieldCheck, Table, UsersThree } from '@phosphor-icons/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Logo } from '@/components/shared/Logo';
import { Ornament } from '@/components/shared/Ornament';
import { StaticHero } from '@/components/three/StaticHero';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useCan3D } from '@/lib/capabilities';
import { eventLabel } from '@/lib/events';
import { formatDate } from '@/lib/format';
import { tokenFor } from '@/lib/invite';
import { useEvents } from '@/stores/eventStore';
import { useGuests } from '@/stores/guestStore';
import { useUi } from '@/stores/uiStore';
import { Play } from '@phosphor-icons/react';

gsap.registerPlugin(ScrollTrigger);
const HeroScene = lazy(() => import('@/components/three/HeroScene'));

const features = [
  { key: 'guests', Icon: UsersThree },
  { key: 'rsvp', Icon: EnvelopeSimple },
  { key: 'reminders', Icon: BellRinging },
  { key: 'seating', Icon: Table },
  { key: 'checkin', Icon: QrCode },
  { key: 'team', Icon: ShieldCheck },
] as const;

export default function Landing() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const rtl = lang === 'ur';
  const reduced = useReducedMotion();
  const can3D = useCan3D();
  const root = useRef<HTMLDivElement>(null);
  const events = useEvents((s) => s.events);
  const guests = useGuests((s) => s.guests);
  const sorted = useMemo(() => [...events].sort((a, b) => a.date.localeCompare(b.date)), [events]);
  const demo = guests.find((g) => !g.respondedAt) ?? guests[0];
  const demoLink = demo ? `/rsvp/${tokenFor(demo)}` : '/app';

  useSmoothScroll(!reduced);

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-hero]', { opacity: 0, y: 28, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.1 });
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, { opacity: 0, y: 36, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      gsap.fromTo('[data-line]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-fn]', start: 'top 80%', end: 'bottom 55%', scrub: true } });
      gsap.to('[data-parallax]', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '[data-cta]', start: 'top bottom', end: 'bottom top', scrub: true } });
    }, root);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={root}>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          {can3D ? <Suspense fallback={<StaticHero rtl={rtl} />}><HeroScene rtl={rtl} /></Suspense> : <StaticHero rtl={rtl} />}
        </div>
        <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-7xl flex-col justify-center px-6 py-20">
          <p data-hero className="eyebrow">{t('landing.eyebrow')}</p>
          <h1 data-hero className="mt-4 max-w-3xl text-5xl leading-[1.04] sm:text-7xl">{t('tagline')}</h1>
          <div data-hero className="gold-rule mt-8 max-w-sm" />
          <p data-hero className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">{t('landing.heroSub')}</p>
          <div data-hero className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/app" className="inline-flex h-14 items-center gap-2 rounded-(--radius-control) bg-sage-600 px-8 text-lg font-medium text-white transition-colors hover:bg-sage-700">{t('landing.ctaPrimary')}<ArrowRight size={20} className="rtl:-scale-x-100" /></Link>
            <Link to={demoLink} className="inline-flex h-14 items-center gap-2 px-2 text-lg font-medium text-sage-700 underline underline-offset-[6px] hover:text-ink">{t('landing.ctaSecondary')}</Link>
            <button onClick={() => useUi.getState().setTour(0)} className="inline-flex h-14 items-center gap-2 px-2 text-lg font-medium text-sage-700 underline underline-offset-[6px] hover:text-ink"><Play size={18} weight="fill" />{t('landing.tour')}</button>
          </div>
        </div>
      </section>

      {/* Functions band */}
      <section id="functions" data-fn className="scroll-mt-20 bg-sage-600 text-ivory">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-end">
            <h2 data-reveal className="max-w-md text-4xl leading-tight sm:text-5xl">{t('landing.fnTitle')}</h2>
            <p data-reveal className="max-w-lg text-lg leading-relaxed text-ivory/90">{t('landing.fnBody')}</p>
          </div>
          <div className="relative mt-14">
            <div className="h-px bg-ivory/25" />
            <div data-line className="absolute inset-x-0 top-0 h-px origin-left bg-gold-500 rtl:origin-right" />
          </div>
          <ol className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {sorted.map((e, i) => (
              <li key={e.id} data-reveal>
                <p className="font-display text-sm italic text-blush-200">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-1 text-3xl">{eventLabel(e, t)}</h3>
                <p className="mt-2 text-sm text-ivory/90">{formatDate(e.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                <p className="mt-1 text-sm text-ivory/80">{e.venue}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features: asymmetric editorial list, not a card grid */}
      <section id="features" className="scroll-mt-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p data-reveal className="eyebrow">{t('landing.featEyebrow')}</p>
              <h2 data-reveal className="mt-3 text-4xl leading-tight sm:text-5xl">{t('landing.featTitle')}</h2>
              <div data-reveal className="gold-rule mt-6 max-w-[12rem]" />
            </div>
          </div>
          <ul className="lg:col-span-8">
            {features.map(({ key, Icon }, i) => (
              <li key={key} data-reveal className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-gold-500/50 py-8 first:border-t-0 first:pt-0 sm:grid-cols-[3rem_auto_1fr]">
                <span className="hidden font-display text-xl italic text-gold-700 sm:block">{String(i + 1).padStart(2, '0')}</span>
                <Icon size={30} weight="light" className="mt-1 text-sage-600" aria-hidden />
                <div>
                  <h3 className="text-2xl sm:text-3xl">{t(`landing.f.${key}.title`)}</h3>
                  <p className="mt-2 max-w-xl leading-relaxed text-ink-soft">{t(`landing.f.${key}.body`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative scroll-mt-20 overflow-hidden bg-sage-100">
        <Ornament className="absolute inset-0 text-sage-600 opacity-[0.06]" color="currentColor" />
        <div className="relative mx-auto max-w-7xl px-6 py-24">
          <p data-reveal className="eyebrow">{t('landing.howEyebrow')}</p>
          <h2 data-reveal className="mt-3 max-w-2xl text-4xl leading-tight sm:text-5xl">{t('landing.howTitle')}</h2>
          <ol className="mt-14 grid gap-12 md:grid-cols-3">
            {(['s1', 's2', 's3'] as const).map((k, i) => (
              <li key={k} data-reveal className={i === 1 ? 'md:mt-10' : i === 2 ? 'md:mt-20' : ''}>
                <span className="font-display text-7xl italic leading-none text-gold-700">{i + 1}</span>
                <h3 className="mt-3 text-2xl">{t(`landing.${k}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{t(`landing.${k}.body`)}</p>
              </li>
            ))}
          </ol>
          <aside data-reveal className="mt-20 max-w-3xl rounded-(--radius-card) border border-gold-500/50 bg-gold-100 p-6">
            <h3 className="text-2xl">{t('landing.demoTitle')}</h3>
            <p className="mt-2 leading-relaxed text-ink">{t('landing.demoBody')}</p>
          </aside>
        </div>
      </section>

      {/* Closing band */}
      <section data-cta className="relative isolate overflow-hidden bg-sage-700 text-ivory">
        <div data-parallax className="absolute -inset-y-16 inset-x-0 -z-10"><Ornament className="text-ivory opacity-[0.07]" color="currentColor" /></div>
        <div className="mx-auto max-w-7xl px-6 py-24 text-center">
          <h2 data-reveal className="mx-auto max-w-2xl text-4xl leading-tight sm:text-6xl">{t('landing.ctaTitle')}</h2>
          <p data-reveal className="mx-auto mt-4 max-w-lg text-lg text-ivory/90">{t('landing.ctaBody')}</p>
          <div data-reveal className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/app" className="inline-flex h-14 items-center gap-2 rounded-(--radius-control) bg-ivory px-8 text-lg font-medium text-ink ring-1 ring-gold-500/60 transition-colors hover:bg-paper">{t('landing.ctaPrimary')}<ArrowRight size={20} className="rtl:-scale-x-100" /></Link>
            <Link to={demoLink} className="inline-flex h-14 items-center px-4 text-lg font-medium text-ivory underline underline-offset-[6px]">{t('landing.ctaSecondary')}</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-ivory">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-ink-soft">
          <Logo />
          <p>{t('landing.footer')}</p>
        </div>
      </footer>
    </div>
  );
}
