export const HAPTICS = {
  tap: 10,
  cardFlip: 12,
  star: 14,
  lantern: [16, 28, 32],
  seal: [25, 45, 50],
  complete: [22, 40, 22, 40, 55],
  toast: [30, 45, 30, 45, 65],
} as const;

export function triggerHaptic(pattern: number | readonly number[] = HAPTICS.tap): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(Array.isArray(pattern) ? [...pattern] : (pattern as number));
  } catch {
    // Ignore on browsers/devices without vibration support
  }
}

