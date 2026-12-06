const PETALS = Array.from({ length: 12 }, (_, i) => ({ left: `${6 + ((i * 37) % 88)}%`, delay: `${(i * 0.7) % 6}s`, dur: `${7 + (i % 5)}s`, size: 8 + (i % 4) * 3 }));
const SPARKS: [number, number, number][] = [[112, 62, 11], [292, 54, 9], [200, 26, 13], [76, 182, 8], [326, 190, 10], [200, 232, 8]];
const star = (s: number) => `M0 ${-s}C1 -2 2 -1 ${s} 0C2 1 1 2 0 ${s}C-1 2 -2 1 ${-s} 0C-2 -1 -1 -2 0 ${-s}Z`;

/** Two sleeved hands meeting in a clasp. Decorative: the data-hs-* hooks are animated by the landing page's scroll timeline. */
export function Handshake({ className }: { className?: string }) {
  return (
    <div className={`viyah-handshake ${className ?? ''}`} aria-hidden>
      {PETALS.map((p, i) => <span key={i} className="hs-petal" style={{ left: p.left, animationDelay: p.delay, animationDuration: p.dur, width: p.size, height: p.size * 1.5 }} />)}
      <svg viewBox="0 0 400 260" role="presentation">
        <defs>
          <radialGradient id="hs-glow"><stop offset="0" stopColor="#f4dfb7" stopOpacity=".85" /><stop offset=".55" stopColor="#e7c28a" stopOpacity=".25" /><stop offset="1" stopColor="#e7c28a" stopOpacity="0" /></radialGradient>
          <linearGradient id="hs-wine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3d2331" /><stop offset="1" stopColor="#8a3d57" /></linearGradient>
          <linearGradient id="hs-ivory" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#efe0c3" /><stop offset="1" stopColor="#fff6e3" /></linearGradient>
          <linearGradient id="hs-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4dfb7" /><stop offset="1" stopColor="#b88a4e" /></linearGradient>
        </defs>
        <circle data-hs-glow cx="200" cy="130" r="150" fill="url(#hs-glow)" />
        {[0, 1, 2].map((i) => <circle key={i} data-hs-ring className="hs-ring" cx="200" cy="130" r="70" fill="none" stroke="#e7c28a" strokeWidth="1.5" />)}
        <g data-hs-shake>
          <g data-hs-left>
            <rect x="-60" y="102" width="170" height="64" rx="16" fill="url(#hs-wine)" />
            <rect x="104" y="98" width="16" height="72" rx="5" fill="url(#hs-gold)" />
            <path d="M120 108H206Q234 108 238 130Q240 152 216 162H120Z" fill="#e9b995" stroke="#b98562" strokeWidth="1" />
          </g>
          <g data-hs-right>
            <rect x="290" y="102" width="170" height="64" rx="16" fill="url(#hs-ivory)" />
            <rect x="280" y="98" width="16" height="72" rx="5" fill="url(#hs-gold)" />
            <path d="M280 108H194Q166 108 162 130Q160 152 184 162H280Z" fill="#c98f68" stroke="#a06a46" strokeWidth="1" />
            {[112, 125, 138, 151].map((y) => <rect key={y} x="150" y={y} width="62" height="12" rx="6" fill="#c98f68" stroke="#a06a46" strokeWidth=".8" />)}
          </g>
          <g data-hs-left>
            <path d="M168 110Q202 86 240 104Q250 112 238 119Q208 106 184 126Z" fill="#e9b995" stroke="#b98562" strokeWidth="1" />
          </g>
        </g>
        {SPARKS.map(([x, y, s], i) => (
          <g key={i} data-hs-spark className="hs-spark" transform={`translate(${x} ${y})`}>
            <path className="hs-twinkle" style={{ animationDelay: `${i * 0.35}s` }} d={star(s)} fill="#f4dfb7" />
          </g>
        ))}
      </svg>
    </div>
  );
}
