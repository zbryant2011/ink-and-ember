export interface InspectSwipeMetrics {
  dx: number;
  dy: number;
  vx: number;
  viewportWidth: number;
}

/**
 * Classifies a pointer gesture during card inspection into next (+1),
 * previous (-1), or no navigation (0). Swiping left advances (+1); swiping
 * right steps back (-1).
 */
export function evaluateInspectSwipe({
  dx,
  dy,
  vx,
  viewportWidth,
}: InspectSwipeMetrics): -1 | 0 | 1 {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX <= absY * 1.15) return 0;

  const commitDistPx = Math.min(64, Math.max(36, viewportWidth * 0.08));
  const commitByDistance = absX >= commitDistPx;
  const commitByFlick =
    absX >= 18 && Math.abs(vx) >= 340 && Math.sign(vx) === Math.sign(dx);

  if (!commitByDistance && !commitByFlick) return 0;
  return dx < 0 ? 1 : -1;
}
