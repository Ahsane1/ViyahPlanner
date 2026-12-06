import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, useOutlet } from 'react-router-dom';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Route transition: a short fade with a tiny lift, one easing curve for the whole app.
 * After each navigation, focus moves to the container (so screen readers announce the new page)
 * and scroll resets to the top.
 */
export function PageTransition({ focusRef }: { focusRef?: React.RefObject<HTMLElement | null> }) {
  const outlet = useOutlet();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: 0 });
    focusRef?.current?.focus({ preventScroll: true });
  }, [pathname, focusRef]);

  if (reduced) return <>{outlet}</>;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {outlet}
      </motion.div>
    </AnimatePresence>
  );
}
