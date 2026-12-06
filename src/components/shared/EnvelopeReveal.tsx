import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWedding } from '@/stores/weddingStore';
import { useCan3D } from '@/lib/capabilities';

const Envelope3D = lazy(() => import('@/components/three/Envelope3D'));

const ease = [0.22, 1, 0.36, 1] as const;
const flap = 'polygon(0 0, 100% 0, 50% 100%)';
/** Length of the staged opening sequence in seconds. Keep equal to OPEN_SECONDS in Envelope3D. */
const SEQ = 2.4;
const times = [0, 0.3, 0.68, 1];

/**
 * Sealed envelope that opens to reveal its children. react-three-fiber envelope when WebGL is usable;
 * otherwise (no WebGL, reduced motion, data-saver) the CSS 3D envelope below, with the same props.
 */
export function EnvelopeReveal({ children, startOpen = false }: { children: React.ReactNode; startOpen?: boolean }) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const { bride, groom } = useWedding();
  const [phase, setPhase] = useState<'closed' | 'opening' | 'open'>(startOpen || reduced ? 'open' : 'closed');
  const flapOpen = phase !== 'closed';
  const can3D = useCan3D();

  const open = () => {
    setPhase('opening');
    setTimeout(() => setPhase('open'), (SEQ + 0.15) * 1000);
  };

  if (phase === 'open') {
    return <motion.div initial={reduced ? false : { opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease }}>{children}</motion.div>;
  }

  return (
    <AnimatePresence>
      <motion.div exit={{ opacity: 0 }} className="flex flex-col items-center pb-10 pt-20">
        {can3D ? (
          <Suspense fallback={<div className="h-[22rem] sm:h-[26rem]" />}><Envelope3D open={flapOpen} /></Suspense>
        ) : (
        <div className="relative h-[19rem] w-full max-w-[32rem] sm:h-[22rem]" style={{ perspective: 1200 }}>
          {/* Envelope pieces fade and drop away in the last stage; the card rises, then comes forward. */}
          <motion.div
            className="absolute inset-0 rounded-md bg-sage-700 shadow-lift"
            animate={flapOpen ? { y: [0, 0, 0, 190], opacity: [1, 1, 1, 0] } : { y: 0, opacity: 1 }}
            transition={{ duration: flapOpen ? SEQ : 0.3, times, ease }}
          />
          <motion.div
            aria-hidden
            className="absolute inset-x-[6%] bottom-5 top-8 rounded-sm bg-paper px-4 pt-6 text-center shadow-soft ring-1 ring-gold-500/50"
            style={{ zIndex: 10 }}
            animate={flapOpen ? { y: [0, 0, -190, -120], scale: [1, 1, 1, 1.22], zIndex: [10, 10, 10, 50] } : { y: 0, scale: 1, zIndex: 10 }}
            transition={{ duration: flapOpen ? SEQ : 0.3, times, ease }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-2 rounded-[2px] border border-gold-500/50" />
            <p className="mt-3 font-display text-3xl leading-tight sm:text-4xl">{bride}</p>
            <p className="font-display text-2xl italic text-gold-500">&amp;</p>
            <p className="font-display text-3xl leading-tight sm:text-4xl">{groom}</p>
          </motion.div>
          <motion.div
            className="absolute inset-0 z-20 rounded-md bg-sage-600"
            style={{ clipPath: 'polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)' }}
            animate={flapOpen ? { y: [0, 0, 0, 190], opacity: [1, 1, 1, 0] } : { y: 0, opacity: 1 }}
            transition={{ duration: flapOpen ? SEQ : 0.3, times, ease }}
          />
          <motion.div
            className="absolute inset-x-0 top-0 h-[56%]"
            style={{ transformOrigin: 'top', transformStyle: 'preserve-3d' }}
            animate={flapOpen ? { rotateX: 180, zIndex: 5, y: [0, 0, 0, 190], opacity: [1, 1, 1, 0] } : { rotateX: 0, zIndex: 30, y: 0, opacity: 1 }}
            transition={{ rotateX: { duration: 0.9, delay: flapOpen ? 0.25 : 0, ease }, zIndex: { delay: flapOpen ? 0.55 : 0, duration: 0 }, y: { duration: SEQ, times, ease }, opacity: { duration: SEQ, times, ease } }}
          >
            <div className="absolute inset-0 bg-sage-600" style={{ clipPath: flap, backfaceVisibility: 'hidden' }} />
            <div className="absolute inset-0 bg-sage-700" style={{ clipPath: flap, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }} />
          </motion.div>
          <motion.span
            aria-hidden className="absolute start-1/2 top-[56%] z-40 grid h-16 w-16 -translate-y-1/2 place-items-center rounded-full bg-gold-500 text-ivory shadow-soft rtl:translate-x-1/2 ltr:-translate-x-1/2"
            animate={flapOpen ? { opacity: 0, scale: [1, 1.25, 0], rotate: [0, -8, 20] } : { opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: flapOpen ? 0.45 : 0.3, ease }}
          >
            <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M16 3c6 4 9 9 9 14a9 9 0 1 1-18 0c0-5 3-10 9-14Z" stroke="currentColor" strokeWidth="1.6" /></svg>
          </motion.span>
        </div>
        )}
        <p className="mt-8 text-sm text-ink-soft">{t('rsvp.tap')}</p>
        <button
          onClick={open} disabled={phase !== 'closed'}
          className="mt-3 h-14 rounded-(--radius-control) bg-ink px-8 text-lg font-medium text-ivory ring-1 ring-gold-500/60 transition-colors hover:bg-sage-700 disabled:opacity-60"
        >
          {t('rsvp.open')}
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
