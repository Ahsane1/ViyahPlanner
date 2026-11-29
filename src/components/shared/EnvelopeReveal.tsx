import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWedding } from '@/stores/weddingStore';
import { useCan3D } from '@/lib/capabilities';

const Envelope3D = lazy(() => import('@/components/three/Envelope3D'));

const ease = [0.22, 1, 0.36, 1] as const;
const flap = 'polygon(0 0, 100% 0, 50% 100%)';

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
    setTimeout(() => setPhase('open'), can3D ? 1500 : 1100);
  };

  if (phase === 'open') {
    return <motion.div initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>{children}</motion.div>;
  }

  return (
    <AnimatePresence>
      <motion.div exit={{ opacity: 0 }} className="flex flex-col items-center pb-10 pt-32">
        {can3D ? (
          <Suspense fallback={<div className="h-72" />}><Envelope3D open={flapOpen} /></Suspense>
        ) : (
        <div className="relative h-60 w-[min(88vw,22rem)]" style={{ perspective: 1000 }}>
          <div className="absolute inset-0 rounded-md bg-sage-700 shadow-lift" />
          <motion.div
            aria-hidden
            className="absolute inset-x-4 bottom-4 top-6 z-10 rounded-sm bg-paper px-4 pt-5 text-center ring-1 ring-gold-500/50"
            animate={{ y: flapOpen ? -110 : 0 }} transition={{ duration: 0.8, delay: 0.35, ease }}
          >
            <p className="font-display text-lg leading-tight">{bride}</p>
            <p className="font-display italic text-gold-500">&amp;</p>
            <p className="font-display text-lg leading-tight">{groom}</p>
          </motion.div>
          <div className="absolute inset-0 z-20 rounded-md bg-sage-600" style={{ clipPath: 'polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)' }} />
          <motion.div
            className="absolute inset-x-0 top-0 h-[8.4rem]"
            style={{ transformOrigin: 'top', transformStyle: 'preserve-3d' }}
            animate={{ rotateX: flapOpen ? 180 : 0, zIndex: flapOpen ? 5 : 30 }}
            transition={{ duration: 0.7, ease, zIndex: { delay: flapOpen ? 0.3 : 0 } }}
          >
            <div className="absolute inset-0 bg-sage-600" style={{ clipPath: flap, backfaceVisibility: 'hidden' }} />
            <div className="absolute inset-0 bg-sage-700" style={{ clipPath: flap, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }} />
          </motion.div>
          <motion.span
            aria-hidden className="absolute left-1/2 top-[6.6rem] z-40 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-gold-500 text-ivory shadow-soft"
            animate={{ opacity: flapOpen ? 0 : 1, scale: flapOpen ? 0.6 : 1 }} transition={{ duration: 0.3 }}
          >
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none"><path d="M16 3c6 4 9 9 9 14a9 9 0 1 1-18 0c0-5 3-10 9-14Z" stroke="currentColor" strokeWidth="1.6" /></svg>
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
