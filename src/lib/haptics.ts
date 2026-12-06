import { useUi } from '@/stores/uiStore';

export type HapticKind = 'tap' | 'select' | 'success' | 'warning' | 'error';

/** Vibration patterns in ms. Kept short: a light tick for taps, a pattern for outcomes. */
const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  select: 14,
  success: [16, 40, 26],
  warning: [28, 50, 28],
  error: [40, 60, 40, 60, 40],
};

let last = 0;

/**
 * Haptic feedback through the Vibration API (Android and most Chromium browsers).
 * iOS Safari does not expose it, so there this is a silent no-op.
 * Respects the "sound and vibration" switch in Settings. Throttled so rapid events (a colour slider) do not buzz continuously.
 */
export function haptic(kind: HapticKind = 'tap') {
  if (!useUi.getState().feedback) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  const now = Date.now();
  if (kind === 'tap' || kind === 'select') { if (now - last < 70) return; }
  last = now;
  try { navigator.vibrate(PATTERNS[kind]); } catch { /* not supported or blocked */ }
}