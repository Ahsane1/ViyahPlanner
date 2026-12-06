const LOBES = [
  { y0: -20, y1: 150, reach: 230 }, { y0: 150, y1: 310, reach: 170 }, { y0: 310, y1: 500, reach: 260 },
  { y0: 500, y1: 650, reach: 150 }, { y0: 650, y1: 830, reach: 240 }, { y0: 830, y1: 1020, reach: 180 },
];
const COLORS = ['#ffd98a', '#ffc2a0', '#fff1c9', '#f4a6b0'];

/** Point on the lobe's cubic curve (both control points share x = reach, so the wire swings inward and back to the wall). */
const at = (l: (typeof LOBES)[number], t: number) => ({ x: 3 * t * (1 - t) * l.reach, y: l.y0 + (l.y1 - l.y0) * (3 * t * t - 2 * t * t * t) });

/** Strings of fairy lights hanging from one wall of the section. Mirrored for the other side with CSS. */
export function FairyLights({ side }: { side: 'start' | 'end' }) {
  return (
    <div className={`viyah-fairy viyah-fairy-${side}`} aria-hidden>
      <svg viewBox="0 0 300 1000" preserveAspectRatio="xMinYMin slice">
        {LOBES.map((l, li) => (
          <g key={li} data-fl-strand>
            <path d={`M0 ${l.y0}C${l.reach} ${l.y0} ${l.reach} ${l.y1} 0 ${l.y1}`} fill="none" stroke="#e7c28a" strokeOpacity=".55" strokeWidth="1.2" />
            <circle cx="0" cy={l.y0} r="3.5" fill="#e7c28a" /><circle cx="0" cy={l.y1} r="3.5" fill="#e7c28a" />
            {Array.from({ length: 9 }, (_, i) => {
              const { x, y } = at(l, (i + 1) / 10);
              const c = COLORS[(i + li) % COLORS.length];
              return (
                <g key={i} className="fl-bulb" style={{ animationDelay: `${((i * 5 + li * 3) % 11) * 0.28}s` }}>
                  <circle cx={x} cy={y + 6} r="11" fill={c} opacity=".22" />
                  <rect x={x - 1.6} y={y} width="3.2" height="4" fill="#8a6d3b" />
                  <circle cx={x} cy={y + 7} r="4" fill={c} />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}
