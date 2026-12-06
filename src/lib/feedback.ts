import { useUi } from '@/stores/uiStore';
import { haptic } from '@/lib/haptics';

let ctx: AudioContext | undefined;
let lastTap = 0;
export type FeedbackKind = 'tap' | 'success' | 'reminder' | 'error';
/** Distinct earcons, no external audio files. Explicit user actions unlock browser audio. */
export function playFeedback(kind: FeedbackKind = 'tap') {
  if (!useUi.getState().feedback) return;
  if (kind === 'tap' && Date.now() - lastTap < 90) return;
  if (kind === 'tap') lastTap = Date.now();
  else haptic(kind === 'error' ? 'error' : 'success');
  const notes = { tap: [420], success: [660, 880], reminder: [784, 1047, 784], error: [330, 220] }[kind];
  try {
    ctx ??= new AudioContext();
    const audio = ctx;
    const play = () => {
      if (!useUi.getState().feedback) return;
      const duration = kind === 'tap' ? 0.065 : 0.20;
      notes.forEach((f, i) => {
        const at = audio.currentTime + i * 0.12;
        const o = audio.createOscillator(); const g = audio.createGain();
        o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(kind === 'tap' ? 0.025 : 0.10, at + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        o.connect(g).connect(audio.destination); o.start(at); o.stop(at + duration + 0.02);
      });
    };
    if (audio.state === 'suspended') void audio.resume().then(play).catch(() => {}); else play();
  } catch { /* audio unavailable; visual feedback remains */ }
}
export function successFeedback() { playFeedback('success'); }
