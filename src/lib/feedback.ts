import { useUi } from '@/stores/uiStore';

let ctx: AudioContext | undefined;

/** Soft two-note chime plus a short vibration. Off when the user turned feedback off in Settings. */
export function successFeedback() {
  if (!useUi.getState().feedback) return;
  try { navigator.vibrate?.(40); } catch { /* not supported */ }
  try {
    ctx ??= new AudioContext();
    const t0 = ctx.currentTime;
    [660, 880].forEach((f, i) => {
      const o = ctx!.createOscillator(); const g = ctx!.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t0 + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.09 + 0.2);
      o.connect(g).connect(ctx!.destination);
      o.start(t0 + i * 0.09); o.stop(t0 + i * 0.09 + 0.22);
    });
  } catch { /* audio blocked */ }
}
