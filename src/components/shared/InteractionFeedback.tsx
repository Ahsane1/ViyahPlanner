import { useEffect } from 'react';
import { playFeedback } from '@/lib/feedback';

/** Capture native, Radix and custom controls, including keyboard-generated clicks. No global success claims. */
export function InteractionFeedback() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const el = event.target.closest<HTMLElement>('button, a[href], [role="button"], [role="tab"], [role="radio"], [role="switch"], input[type="radio"], input[type="checkbox"], summary');
      if (!el || el.matches(':disabled,[aria-disabled="true"]')) return;
      // Anything inside [data-silent] is a picker the person taps through; it stays quiet until they confirm.
      if (!el.closest('[data-silent]')) playFeedback('tap');
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.classList.remove('interaction-ack');
      void el.offsetWidth;
      el.classList.add('interaction-ack');
    };
    const onEnd = (event: AnimationEvent) => { if (event.animationName === 'interaction-ack' && event.target instanceof Element) event.target.classList.remove('interaction-ack'); };
    document.addEventListener('click', onClick, true); document.addEventListener('animationend', onEnd);
    return () => { document.removeEventListener('click', onClick, true); document.removeEventListener('animationend', onEnd); };
  }, []);
  return null;
}
