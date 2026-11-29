/** Reads a colour token from tokens.css so WebGL scenes use the same palette as the CSS. */
export function token(name: string, fallback = '#ffffff') {
  if (typeof document === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
  return v || fallback;
}
