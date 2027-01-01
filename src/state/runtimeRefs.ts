/**
 * High-frequency mutable state shared across R3F components inside useFrame
 * without triggering React re-renders or Zustand writes at 60fps.
 */

export interface PoseSnapshot {
  pos: [number, number, number];
  rot: [number, number, number];
}

export const runtimeRefs = {
  cameraTrauma: 0,
  tearProgress: 0,
  tearVelocity: 0,
  packLaunchOrigin: [5.1, 0.35, -1.9] as [number, number, number],
  dragWorldPos: [5.1, 0.8, -1.9] as [number, number, number],
  dragInDropZone: false,
  pointerNdc: [0, 0] as [number, number],
  peekOriginByCardId: {} as Record<string, PoseSnapshot>,
  activePackTornOut: false,
  lastCardDealTimeMs: 0,
  inspectDragOffsetX: 0,
  inspectDragging: false,
  suppressInspectClickUntilMs: 0,
  revealLightPos: [0, 1.5, 0] as [number, number, number],
  revealLightColor: '#F5C451',
  revealLightIntensity: 0,
  ambientDimTarget: 0,
  cameraPunch: 0,
  showcaseLockedUntilMs: 0,
};

export function addCameraTrauma(amount: number, intensityScale = 1.0): void {
  runtimeRefs.cameraTrauma = Math.min(
    1,
    Math.max(runtimeRefs.cameraTrauma, 0) + Math.max(0, amount) * intensityScale,
  );
}

export function clearPeekOrigins(): void {
  runtimeRefs.peekOriginByCardId = {};
}

export function triggerHaptic(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported vibration permissions / environments
  }
}
