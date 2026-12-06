import { useId } from 'react';

/** Low-opacity jali-style lattice used behind cards and hero areas. Pure SVG, no image weight. */
export function Ornament({ className, color = 'currentColor' }: { className?: string; color?: string }) {
  const id = useId();
  return (
    <svg aria-hidden className={className} width="100%" height="100%">
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M24 2c5 7 5 13 0 20-5-7-5-13 0-20Zm0 24c5 7 5 13 0 20-5-7-5-13 0-20ZM2 24c7-5 13-5 20 0-7 5-13 5-20 0Zm24 0c7-5 13-5 20 0-7 5-13 5-20 0Z" fill="none" stroke={color} strokeWidth="0.9" />
          <circle cx="24" cy="24" r="2" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
