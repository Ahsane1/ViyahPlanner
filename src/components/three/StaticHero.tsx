import { Ornament } from '@/components/shared/Ornament';

/** Fallback for no-WebGL, reduced motion and data-saver: the same mandala as flat SVG. No JS cost. */
export function StaticHero({ rtl = false }: { rtl?: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <Ornament className="absolute inset-0 text-sage-500 opacity-[0.07]" color="currentColor" />
      <svg viewBox="-200 -200 400 400" className={`absolute top-1/2 h-[min(80vw,34rem)] -translate-y-1/2 text-gold-500 ${rtl ? 'start-[-8%] lg:start-[4%]' : 'end-[-30%] lg:end-[4%]'}`} fill="none" stroke="currentColor" strokeWidth="0.9">
        <circle r="190" opacity="0.6" /><circle r="110" />
        {Array.from({ length: 24 }, (_, i) => <path key={i} transform={`rotate(${i * 15}) translate(0 -110)`} d="M0 0C26 -30 20 -80 0 -96 -20 -80 -26 -30 0 0Z" />)}
        {Array.from({ length: 16 }, (_, i) => <path key={i} className="text-sage-600" transform={`rotate(${i * 22.5}) translate(0 -42)`} d="M0 0C10 -14 8 -34 0 -42 -8 -34 -10 -14 0 0Z" />)}
        <circle r="13" />
      </svg>
    </div>
  );
}
