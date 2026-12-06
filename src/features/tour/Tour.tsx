import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, X, Lightbulb, Lightning } from '@phosphor-icons/react';
import { Button } from '@/components/ui';
import { useUi } from '@/stores/uiStore';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { demoGuestPath } from '@/lib/demo';
import { cn } from '@/lib/utils';
import { STEPS, CHAPTERS } from './steps';

interface Box { top: number; left: number; width: number; height: number }

const PAD = 8;
const CARD_W = 352;
const GAP = 16;

/** The element to spotlight, or null when it is missing or not visible (e.g. the sidebar on a phone). */
function findTarget(selector?: string): HTMLElement | null {
  if (!selector) return null;
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null;
}

/**
 * Guided demo. Walks the real screens in the order a first-time organizer would use them:
 * a spotlight glides to the thing being explained, the rest of the page is dimmed but stays clickable,
 * and the card says what it is and what to try.
 */
export function Tour() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { tour, setTour, simulateLive, setSimulateLive } = useUi();
  const [box, setBox] = useState<Box | null>(null);
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [cardH, setCardH] = useState(260);
  const card = useRef<HTMLElement>(null);
  const scrolledFor = useRef<number | null>(null);

  const step = tour === null ? undefined : STEPS[tour];

  // Open the screen for this step.
  useEffect(() => {
    if (tour === null) return;
    const s = STEPS[tour];
    if (s) navigate(s.to === '@guest' ? demoGuestPath() : s.to);
    scrolledFor.current = null;
    setBox(null);
  }, [tour, navigate]);

  // Keyboard: Esc closes, arrows move, unless the person is typing.
  useEffect(() => {
    if (tour === null) return;
    const on = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
      if (e.key === 'Escape') setTour(null);
      else if (!typing && e.key === 'ArrowRight') setTour(tour < STEPS.length - 1 ? tour + 1 : null);
      else if (!typing && e.key === 'ArrowLeft' && tour > 0) setTour(tour - 1);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [tour, setTour]);

  // Track the target. Pages load lazily, so keep looking for a moment, then keep it in sync while the page settles or scrolls.
  const measure = useCallback(() => {
    setVp({ w: window.innerWidth, h: window.innerHeight });
    const el = findTarget(step?.target);
    if (!el) { setBox(null); return; }
    if (scrolledFor.current !== tour) {
      scrolledFor.current = tour;
      const r = el.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight - 80) el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    }
    const r = el.getBoundingClientRect();
    setBox((p) => (p && Math.abs(p.top - r.top) < 0.5 && Math.abs(p.left - r.left) < 0.5 && Math.abs(p.width - r.width) < 0.5 && Math.abs(p.height - r.height) < 0.5 ? p : { top: r.top, left: r.left, width: r.width, height: r.height }));
  }, [step, tour, reduced]);

  useEffect(() => {
    if (tour === null) return;
    measure();
    const id = window.setInterval(measure, 200);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => { window.clearInterval(id); window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true); };
  }, [tour, measure]);

  useLayoutEffect(() => { if (card.current) setCardH(card.current.offsetHeight); }, [tour, box]);

  if (tour === null || !step) return null;

  const last = tour === STEPS.length - 1;
  const first = tour === 0;
  const id = step.id;
  const Icon = step.Icon;
  const centered = step.placement === 'center';
  const small = vp.w < 640;
  const chapterIdx = CHAPTERS.indexOf(step.chapter);
  const pct = ((tour + 1) / STEPS.length) * 100;

  // Where the card goes: beside the spotlight when it fits, otherwise docked in the corner.
  let pos: React.CSSProperties | undefined;
  let docked = true;
  if (!centered && box && !small) {
    const w = Math.min(CARD_W, vp.w - 24);
    const left = Math.min(Math.max(12, box.left), vp.w - w - 12);
    const below = box.top + box.height + PAD + GAP;
    const above = box.top - PAD - GAP - cardH;
    if (below + cardH <= vp.h - 12) { pos = { top: below, left, width: w }; docked = false; }
    else if (above >= 12) { pos = { top: above, left, width: w }; docked = false; }
  }

  const go = (n: number | null) => setTour(n);
  const motion = reduced ? '' : 'tour-animated';

  return (
    <div className={cn('print:hidden', motion)} data-tour-root>
      {/* A soft dim for the middle-of-screen steps, or the spotlight that glides to the target. */}
      {centered || !box ? (
        <div className={cn('tour-dim fixed inset-0 z-[39]', centered ? 'tour-dim-on' : 'pointer-events-none')} aria-hidden />
      ) : null}
      {!centered && box && (
        <div
          aria-hidden
          className="tour-spot pointer-events-none fixed z-[39]"
          style={{ top: box.top - PAD, left: box.left - PAD, width: box.width + PAD * 2, height: box.height + PAD * 2 }}
        />
      )}

      <aside
        ref={card}
        key={tour}
        role="region"
        aria-label={t('tour.label')}
        style={centered ? undefined : pos}
        className={cn(
          'tour-card fixed z-40 rounded-(--radius-card) bg-ink p-5 text-ivory shadow-lift ring-1 ring-gold-500/60',
          centered
            ? 'start-1/2 top-1/2 w-[min(92vw,26rem)] -translate-y-1/2 text-center ltr:-translate-x-1/2 rtl:translate-x-1/2 tour-card-center'
            : cn(!pos && 'bottom-20 end-4 w-[min(92vw,22rem)]', small && 'inset-x-3 bottom-20 !start-3 !end-3 !top-auto !w-auto'),
        )}
      >
        {last && !reduced && (
          <span aria-hidden className="tour-confetti">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${i * (360 / 14)}deg`, ['--d' as string]: `${(i % 4) * 60}ms` }} />)}</span>
        )}

        <div className="flex items-start justify-between gap-3">
          <p className="eyebrow !text-gold-100">{t(`tour.chapter.${step.chapter}`)} · {t('tour.step', { n: tour + 1, total: STEPS.length })}</p>
          <button onClick={() => go(null)} aria-label={t('common.close')} className="-m-1 rounded p-1 text-ivory/80 hover:bg-ivory/10"><X size={18} /></button>
        </div>

        <div className={cn('mt-3 flex items-start gap-3', centered && 'flex-col items-center')}>
          <span className="tour-icon grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ivory/10 text-gold-100 ring-1 ring-gold-500/60" aria-hidden><Icon size={24} weight="light" /></span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl leading-tight text-ivory" aria-live="polite">{t(`tour.${id}.title`)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ivory/90">{t(`tour.${id}.body`)}</p>
          </div>
        </div>

        <p className={cn('mt-3 flex items-start gap-2 rounded-(--radius-control) bg-ivory/10 px-3 py-2 text-start text-xs leading-relaxed text-ivory/90', !t(`tour.${id}.tip`, { defaultValue: '' }) && 'hidden')}>
          <Lightbulb size={16} weight="fill" className="mt-0.5 shrink-0 text-gold-100" aria-hidden />{t(`tour.${id}.tip`, { defaultValue: '' })}
        </p>

        {step.live && (
          <Button size="sm" className="mt-3 w-full bg-gold-100 text-ink hover:bg-white" onClick={() => setSimulateLive(!simulateLive)} aria-pressed={simulateLive}>
            <Lightning size={16} weight="fill" />{simulateLive ? t('tour.liveOn') : t('tour.liveStart')}
          </Button>
        )}

        {/* Progress: a bar for the whole tour and a dot for each chapter. */}
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-ivory/15" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={tour + 1} aria-label={t('tour.label')}>
          <div className="tour-bar h-full rounded-full bg-gold-100" style={{ width: `${pct}%` }} />
        </div>
        <ol className="mt-2 flex justify-center gap-1.5" aria-hidden>
          {CHAPTERS.map((c, i) => <li key={c} className={cn('tour-dot h-1.5 rounded-full', i === chapterIdx ? 'w-5 bg-gold-100' : i < chapterIdx ? 'w-1.5 bg-gold-100/70' : 'w-1.5 bg-ivory/25')} />)}
        </ol>

        <div className="mt-4 flex items-center justify-between gap-2">
          {first
            ? <Button variant="ghost" size="sm" className="text-ivory hover:bg-ivory/10" onClick={() => go(null)}>{t('tour.skip')}</Button>
            : <Button variant="ghost" size="sm" className="text-ivory hover:bg-ivory/10" onClick={() => go(tour - 1)}><ArrowLeft size={16} className="rtl:-scale-x-100" />{t('tour.back')}</Button>}
          <Button size="sm" className="tour-next bg-ivory text-ink hover:bg-white" onClick={() => go(last ? null : tour + 1)}>
            {first ? t('tour.start') : last ? t('tour.finish') : t('tour.next')}{!last && <ArrowRight size={16} className="rtl:-scale-x-100" />}
          </Button>
        </div>
      </aside>
    </div>
  );
}
