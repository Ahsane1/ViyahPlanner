import { Component, type ReactNode, lazy, Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BellRinging, EnvelopeSimple, QrCode, ShieldCheck, Table, UsersThree, Play } from '@phosphor-icons/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Logo } from '@/components/shared/Logo';
import { Ornament } from '@/components/shared/Ornament';
import { Handshake } from '@/components/shared/Handshake';
import { FairyLights } from '@/components/shared/FairyLights';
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
import './landing.css';

gsap.registerPlugin(ScrollTrigger);
const HeroScene = lazy(() => import('@/components/three/HeroScene'));
const features = [ { key: 'guests', Icon: UsersThree, route: 'guests' }, { key: 'rsvp', Icon: EnvelopeSimple, route: 'invitations' }, { key: 'reminders', Icon: BellRinging, route: 'invitations?tab=reminders' }, { key: 'seating', Icon: Table, route: 'seating' }, { key: 'checkin', Icon: QrCode, route: '/checkin' }, { key: 'team', Icon: ShieldCheck, route: 'team' } ] as const;
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
function SceneFallback({ rtl }: { rtl: boolean }) { return <><StaticHero rtl={rtl}/><div className="viyah-fallback-card"><span>✦</span><i>Viyah</i><small>THE WEDDING EDIT</small></div></>; }
const art: Record<string, string> = { dholki: 'dholki', mehndi: 'mehndi', baraat: 'baraat', walima: 'walima' };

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
    const cleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: .15 } });
      gsap.from('[data-hero]', { opacity: 0, y: 35, duration: .85, ease: 'power3.out', stagger: .12, delay: .12 });
      gsap.from('[data-opening]', { scale: .72, opacity: 0, rotation: -8, duration: 1.45, ease: 'power3.out' });
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => gsap.from(el, { opacity: 0, y: 38, duration: .75, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 91%', once: true } }));
      gsap.utils.toArray<HTMLElement>('[data-event-card]').forEach((el, i) => gsap.from(el, { opacity: 0, y: 70, rotation: i % 2 ? 3 : -3, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
      gsap.utils.toArray<HTMLElement>('[data-feature-card]').forEach((el, i) => gsap.from(el, { opacity: 0, x: i % 2 ? 45 : -45, duration: .75, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
      gsap.utils.toArray<HTMLElement>('[data-step]').forEach((el, i) => gsap.from(el, { opacity: 0, y: 55, scale: .92, duration: .8, delay: i * .08, ease: 'back.out(1.35)', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.viyah-steps', start: 'top 85%', once: true } }));
      gsap.to('.viyah-fallback-card', { xPercent: rtl ? 150 : -150, rotation: 12, ease: 'none', scrollTrigger: { trigger: '[data-story]', start: 'top bottom', end: 'top top', scrub: true } });
      gsap.to('[data-story-orbit]', { rotate: 110, scale: 1.3, ease: 'none', scrollTrigger: { trigger: '[data-story]', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.to('[data-glow-a]', { xPercent: 35, yPercent: 50, ease: 'none', scrollTrigger: { trigger: '.viyah-story-world', start: 'top top', end: 'bottom top', scrub: 1 } });
      gsap.to('[data-glow-b]', { xPercent: -45, yPercent: -25, ease: 'none', scrollTrigger: { trigger: '.viyah-story-world', start: 'top top', end: 'bottom top', scrub: 1.2 } });
      gsap.fromTo('[data-line]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-fn]', start: 'top 80%', end: 'bottom 55%', scrub: true } });
      // Fairy lights drop in from both walls as the celebrations section scrolls past.
      gsap.from('[data-fl-strand]', { y: -110, opacity: 0, stagger: { each: .2, from: 'start' }, ease: 'power2.out', scrollTrigger: { trigger: '[data-fn]', start: 'top 70%', end: 'bottom 65%', scrub: .8 } });
      // Handshake: hands slide together, clasp, shake, then sparks and rings burst out.
      gsap.timeline({ scrollTrigger: { trigger: '[data-cta]', start: 'top 62%', once: true } })
        .from('[data-hs-left]', { x: -260, opacity: 0, duration: 1.05, ease: 'power3.out' }, 0)
        .from('[data-hs-right]', { x: 260, opacity: 0, duration: 1.05, ease: 'power3.out' }, 0)
        .from('[data-hs-glow]', { opacity: 0, scale: .3, svgOrigin: '200 130', duration: 1.3, ease: 'power2.out' }, .4)
        .fromTo('[data-hs-shake]', { rotation: -5, svgOrigin: '200 130' }, { rotation: 5, svgOrigin: '200 130', duration: .12, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 1)
        .to('[data-hs-shake]', { rotation: 0, svgOrigin: '200 130', duration: .2, ease: 'power2.out' })
        .fromTo('[data-hs-ring]', { scale: .5, opacity: .95 }, { scale: 2.4, opacity: 0, duration: 1.5, stagger: .28, ease: 'power2.out' }, 1.1)
        .from('[data-hs-spark]', { scale: 0, opacity: 0, duration: .6, stagger: .09, ease: 'back.out(2.4)' }, 1.15);
      gsap.to('[data-parallax]', { yPercent: -20, rotation: 12, ease: 'none', scrollTrigger: { trigger: '[data-cta]', start: 'top bottom', end: 'bottom top', scrub: true } });

      gsap.utils.toArray<HTMLElement>('[data-tilt]').forEach((el) => {
        const move = (event: PointerEvent) => {
          const box = el.getBoundingClientRect();
          const x = (event.clientX - box.left) / box.width - .5;
          const y = (event.clientY - box.top) / box.height - .5;
          gsap.to(el, { rotateY: x * 7, rotateX: y * -7, transformPerspective: 850, duration: .35, ease: 'power2.out' });
        };
        const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: .5, ease: 'power3.out' });
        el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
        cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
      });
    }, root);
    let active = true; document.fonts?.ready.then(() => { if (active) ScrollTrigger.refresh(); });
    return () => { active = false; cleanups.forEach((fn) => fn()); ctx.revert(); };
  }, [reduced, rtl]);
  return <div ref={root} className="viyah-landing">
    <div className="viyah-progress" aria-hidden><span data-progress /></div>
    <div className="viyah-story-world">
      <div className="viyah-ambient viyah-ambient-a" data-glow-a aria-hidden />
      <div className="viyah-ambient viyah-ambient-b" data-glow-b aria-hidden />
      <div className="viyah-sticky-scene" aria-hidden="true"><div className="viyah-scene-inner" data-opening>
        <div className="viyah-orbit-lines" />
        {can3D && !reduced ? <SceneBoundary fallback={<SceneFallback rtl={rtl}/>}><Suspense fallback={<SceneFallback rtl={rtl}/>}><HeroScene rtl={rtl}/></Suspense></SceneBoundary> : <SceneFallback rtl={rtl}/>}
      </div></div>
      <section className="viyah-hero">
        <div className="viyah-wrap viyah-hero-inner">
          <div className="viyah-hero-copy">
            <h1 data-hero className="mt-0">{t('tagline')}</h1>
            <p data-hero className="viyah-hero-sub">{t('landing.heroSub')}</p>
            <div data-hero className="viyah-hero-actions"><Link to="/app" className="viyah-primary">{t('landing.ctaPrimary')}<ArrowRight size={20} className="rtl:-scale-x-100"/></Link><Link to={demoLink} className="viyah-textlink">{t('landing.ctaSecondary')}</Link></div>
            <div data-hero className="viyah-hero-bottom"><button onClick={() => useUi.getState().setTour(0)}><Play size={16} weight="fill"/>{t('landing.tour')}</button></div>
          </div>
        </div>
      </section>
      <section id="story" data-story className="viyah-story-section">
        <div data-story-orbit className="viyah-story-orbit" aria-hidden>✧</div>
        <div className="viyah-wrap viyah-story-inner"><div data-reveal className="viyah-story-copy"><h2>{t('upgrade.storyTitle')}</h2><p>{t('upgrade.storyBody')}</p><Link className="viyah-primary" to="/app/invitations">{t('upgrade.storyCTA')}<ArrowRight size={18}/></Link></div></div>
      </section>
    </div>
    <div className="viyah-ribbon" aria-hidden><div><span>MEHNDI</span><i>✦</i><span>DHOLKI</span><i>✦</i><span>BARAAT</span><i>✦</i><span>WALIMA</span><i>✦</i><span>MEHNDI</span><i>✦</i><span>DHOLKI</span><i>✦</i><span>BARAAT</span><i>✦</i><span>WALIMA</span><i>✦</i></div></div>
    <section id="functions" data-fn className="viyah-events scroll-mt-20">
      <Ornament className="viyah-event-ornament" color="currentColor"/>
      <FairyLights side="start"/><FairyLights side="end"/>
      <div className="viyah-wrap relative"><div className="viyah-section-heading"><h2 data-reveal>{t('landing.fnTitle')}</h2><p data-reveal>{t('landing.fnBody')}</p></div><div className="viyah-line"><div data-line/></div>
      <div className="viyah-event-grid">{sorted.map((e,i) => <div data-event-card key={e.id} className="viyah-event-wrap"><Link data-tilt to={`/app/events/${e.id}`} className="viyah-event-card" style={{ backgroundImage: `linear-gradient(180deg, transparent 26%, rgba(21,15,20,.88) 83%), url('/art/${art[e.kind] ?? 'walima'}.svg')` }}><div className="viyah-event-shine"/><div className="viyah-event-top"><span>{String(i+1).padStart(2,'0')}</span><ArrowRight size={20}/></div><div className="viyah-event-info"><span className="viyah-event-date">{formatDate(e.date,lang,{weekday:'long',day:'numeric',month:'long'})}</span><h3>{eventLabel(e,t)}</h3><p>{e.venue}</p><span className="viyah-event-link">{t('upgrade.eventLink')} <ArrowRight size={14}/></span></div></Link></div>)}</div>
      </div>
    </section>
    <section id="features" className="viyah-features scroll-mt-20"><div className="viyah-feature-glow" aria-hidden/><div className="viyah-wrap relative"><div className="viyah-section-heading"><h2 data-reveal>{t('landing.featTitle')}</h2><p data-reveal>{t('landing.featEyebrow')}</p></div><div className="viyah-feature-grid">{features.map(({key,Icon,route},i)=><div key={key} data-feature-card><Link to={route.startsWith('/') ? route : `/app/${route}`} className="viyah-feature"><div className="viyah-feature-top"><span>{String(i+1).padStart(2,'0')}</span><ArrowRight size={19}/></div><div className="viyah-feature-icon"><Icon size={36} weight="duotone"/></div><h3>{t(`landing.f.${key}.title`)}</h3><p>{t(`landing.f.${key}.body`)}</p></Link></div>)}</div></div></section>
    <section id="how" className="viyah-how scroll-mt-20"><Ornament className="viyah-event-ornament" color="currentColor"/><div className="viyah-wrap relative"><h2 data-reveal>{t('landing.howTitle')}</h2><div className="viyah-steps">{([['s1','/app/guests'],['s2','/app/invitations'],['s3','/app/seating']] as const).map(([k,to],i)=><Link data-step key={k} to={to} className="viyah-step"><span className="viyah-step-number">0{i+1}</span><h3>{t(`landing.${k}.title`)}</h3><p>{t(`landing.${k}.body`)}</p><span className="viyah-step-go">{t(`landing.${k}.go`)}<ArrowRight size={16} className="rtl:-scale-x-100"/></span></Link>)}</div><aside data-reveal className="viyah-demo"><div><h3>{t('landing.demoTitle')}</h3><p>{t('landing.demoBody')}</p></div><button className="viyah-primary" onClick={()=>useUi.getState().setTour(0)}><Play size={17} weight="fill"/>{t('landing.tour')}</button></aside></div></section>
    <section data-cta className="viyah-cta"><div className="viyah-cta-art" data-parallax><Ornament color="currentColor" className="absolute inset-0"/></div><div className="viyah-wrap relative text-center"><Handshake className="viyah-cta-hands"/><h2 data-reveal>{t('landing.ctaTitle')}</h2><p data-reveal>{t('landing.ctaBody')}</p><div data-reveal className="viyah-hero-actions justify-center"><Link to="/app" className="viyah-primary">{t('landing.ctaPrimary')}<ArrowRight size={20}/></Link><Link to={demoLink} className="viyah-textlink">{t('landing.ctaSecondary')}</Link></div></div></section>
    <footer className="border-t border-line bg-ivory"><div className="viyah-wrap flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-ink-soft"><Logo/><p>{t('landing.footer')}</p></div></footer>
  </div>;
}
