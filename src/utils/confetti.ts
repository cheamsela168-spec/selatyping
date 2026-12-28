import confetti from 'canvas-confetti';

/**
 * Launches a celebratory multi-burst confetti animation when both daily targets are met.
 * Respects prefers-reduced-motion so sensitive users aren't overwhelmed.
 */
export function fireDailyGoalConfetti(): void {
  if (typeof window === 'undefined') return;
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const palette = ['#10b981', '#2563eb', '#f59e0b', '#ec4899', '#8b5cf6'];

  confetti({
    particleCount: 90,
    spread: 72,
    origin: { y: 0.65 },
    colors: palette,
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 58,
      origin: { x: 0.05, y: 0.72 },
      colors: palette,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 58,
      origin: { x: 0.95, y: 0.72 },
      colors: palette,
      disableForReducedMotion: true,
    });
  }, 220);
}
