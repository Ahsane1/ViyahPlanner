import { useId } from 'react';

/** Deterministic pseudo-random numbers, so a "torn" edge looks the same on every render and in print. */
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

/** CSS clip-path polygon with a hand-torn edge. `amp` is the roughness in percent of the box. */
export function tornPolygon(seed: number, amp: number) {
  const r = rng(seed);
  const j = () => r() * amp;
  const N = 28;
  const f = (n: number) => n.toFixed(2);
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) pts.push(`${f((i / N) * 100)}% ${f(j())}%`);
  for (let i = 1; i <= N; i++) pts.push(`${f(100 - j())}% ${f((i / N) * 100)}%`);
  for (let i = N - 1; i >= 0; i--) pts.push(`${f((i / N) * 100)}% ${f(100 - j())}%`);
  for (let i = N - 1; i >= 1; i--) pts.push(`${f(j())}% ${f((i / N) * 100)}%`);
  return `polygon(${pts.join(',')})`;
}

interface SprigProps { leaf: string; gold: string; className?: string }

/** Olive-style sprig: a curved stem with paired leaves, alternating leaf and gold. Decorative only. */
export function Sprig({ leaf, gold, className }: SprigProps) {
  const rows = Array.from({ length: 8 }, (_, i) => i);
  return (
    <svg aria-hidden viewBox="0 0 60 200" className={className}>
      <path d="M30 198 C26 150 36 90 30 8" fill="none" stroke={leaf} strokeWidth="1.6" strokeLinecap="round" />
      {rows.map((i) => {
        const y = 24 + i * 22;
        const x = 30 + (i % 2 ? 1 : -1) * Math.sin(i) * 1.5;
        const c = i % 3 === 1 ? gold : leaf;
        return (
          <g key={i}>
            <ellipse cx={x - 11} cy={y} rx="12" ry="4.6" transform={`rotate(-28 ${x - 11} ${y})`} fill={c} />
            <ellipse cx={x + 11} cy={y - 8} rx="12" ry="4.6" transform={`rotate(28 ${x + 11} ${y - 8})`} fill={i % 3 === 0 ? gold : leaf} />
          </g>
        );
      })}
    </svg>
  );
}

/** Eucalyptus spray: a curved stem with round leaves. */
export function Spray({ leaf, light, className }: { leaf: string; light: string; className?: string }) {
  const dots: [number, number, number][] = [[18, 78, 6], [28, 62, 7], [40, 49, 6.5], [52, 36, 7], [66, 26, 6], [80, 16, 5.5], [30, 82, 5], [46, 68, 5.5], [60, 54, 5], [74, 40, 5]];
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={className}>
      <path d="M8 94 C36 76 58 46 90 8" fill="none" stroke={leaf} strokeWidth="1.4" strokeLinecap="round" />
      {dots.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? light : leaf} opacity={0.92} />)}
    </svg>
  );
}

interface RoseProps { outer: string; mid: string; heart: string; line: string; className?: string }

/** A flat, layered rosette. Two rings of petals around a heart. */
export function Rose({ outer, mid, heart, line, className }: RoseProps) {
  const ring = (n: number, off: number, cy: number, rx: number, ry: number, fill: string) =>
    Array.from({ length: n }, (_, i) => (
      <ellipse key={`${cy}-${i}`} cx="0" cy={cy} rx={rx} ry={ry} transform={`rotate(${off + (i * 360) / n})`} fill={fill} stroke={line} strokeOpacity="0.45" strokeWidth="0.8" />
    ));
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" className={className}>
      {ring(6, 0, -24, 17, 21, outer)}
      {ring(5, 18, -14, 12, 15, mid)}
      <circle r="10" fill={heart} stroke={line} strokeOpacity="0.5" strokeWidth="0.8" />
      <path d="M-6 1a6 6 0 0 1 11-3.5 4.5 4.5 0 0 1-6 5.5 3 3 0 0 1 2.2-3.8" fill="none" stroke={line} strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Wax seal with a scalloped edge and the couple's initials. */
export function Seal({ initials, wax, ink, className }: { initials: string; wax: string; ink: string; className?: string }) {
  const id = useId();
  const edge = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2;
    const r = 46 + 2 * Math.sin(a * 11);
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  });
  return (
    <svg role="img" aria-label={initials} viewBox="0 0 100 100" className={className}>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" style={{ stopColor: 'var(--color-paper)', stopOpacity: 0.4 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-ink)', stopOpacity: 0.22 }} />
        </radialGradient>
      </defs>
      <path d={`M${edge.join('L')}Z`} fill={wax} />
      <path d={`M${edge.join('L')}Z`} fill={`url(#${id})`} />
      <circle cx="50" cy="50" r="35" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.4" />
      <text x="50" y="59" textAnchor="middle" fontSize={initials.length > 3 ? 20 : 25} fontFamily="var(--font-display)" fontWeight="600" fill={ink} fillOpacity="0.92">{initials}</text>
    </svg>
  );
}