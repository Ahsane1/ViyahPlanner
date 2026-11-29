import { useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

let webgl: boolean | undefined;

/** One throwaway context probe per page load. Releases the context straight away. */
export function webglAvailable() {
  if (webgl !== undefined) return webgl;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    webgl = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

const saveData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** True when it is worth mounting a WebGL canvas: WebGL works, no reduced-motion preference, no data-saver. */
export function useCan3D() {
  const reduced = useReducedMotion();
  const [ok] = useState(() => webglAvailable() && !saveData());
  return ok && !reduced;
}
