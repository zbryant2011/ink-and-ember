import * as THREE from 'three';

const DESKTOP_REFERENCE_ASPECT = 1.45;
const MIN_ASPECT_CLAMP = 0.45;
const MAX_DISTANCE_SCALE = 2.1;

/**
 * Keeps desktop framing unchanged (aspect >= 1.45) while smoothly pulling the
 * camera back on narrower or portrait mobile viewports so stacks and cards fit.
 */
export function computeResponsiveDistance(baseDist: number, aspect: number): number {
  const safeAspect = Math.max(MIN_ASPECT_CLAMP, aspect);
  if (safeAspect >= DESKTOP_REFERENCE_ASPECT) {
    return baseDist;
  }
  const scale = Math.min(MAX_DISTANCE_SCALE, DESKTOP_REFERENCE_ASPECT / safeAspect);
  return baseDist * scale;
}

export interface PlaymatBounds {
  width: number;
  height: number;
  centerZ: number;
}

/**
 * Computes the exact 16:9 plane size and Z-center at y = 0 so table_playmat
 * fills the entire visible camera frustum across 16:9 desktop, 20:9/21:9 mobile
 * landscape, and portrait viewports with trauma-shake margin and zero stretching.
 */
export function computePlaymatBounds(aspect: number, pitchDeg = 25): PlaymatBounds {
  const safeAspect = Math.max(MIN_ASPECT_CLAMP, aspect);
  const clampedPitchDeg = Math.max(8, Math.min(50, pitchDeg));
  const pitch = THREE.MathUtils.degToRad(clampedPitchDeg);
  const fovRad = THREE.MathUtils.degToRad(38);
  const refDist = computeResponsiveDistance(12.6, safeAspect);

  const lookY = 0.08;
  const lookZ = 0.05;
  const camY = lookY + refDist * Math.cos(pitch);
  const camZ = lookZ + refDist * Math.sin(pitch);

  const tanH = Math.tan(fovRad / 2);
  const tanW = tanH * safeAspect;

  // Ray-plane intersection with ground plane y = 0 for top (ndcY=+1) and bottom (ndcY=-1) rays
  const dyTop = -Math.cos(pitch) + tanH * Math.sin(pitch);
  const dzTop = -Math.sin(pitch) - tanH * Math.cos(pitch);
  const tTop = -camY / dyTop;
  const zMin = camZ + tTop * dzTop;
  const visibleTopHalfX = tTop * tanW;

  const dyBot = -Math.cos(pitch) - tanH * Math.sin(pitch);
  const dzBot = -Math.sin(pitch) + tanH * Math.cos(pitch);
  const tBot = -camY / dyBot;
  const zMax = camZ + tBot * dzBot;

  const visibleDepth = zMax - zMin;
  const centerZ = (zMin + zMax) * 0.5;
  const margin = 1.08;

  const minW = Math.max(
    visibleTopHalfX * 2 * margin,
    visibleDepth * margin * (16 / 9),
  );
  return {
    width: minW,
    height: minW * (9 / 16),
    centerZ,
  };
}

export interface TraumaShakeScratch {
  forward: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
  worldUp: THREE.Vector3;
  offset: THREE.Vector3;
}

export function createTraumaShakeScratch(): TraumaShakeScratch {
  return {
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    worldUp: new THREE.Vector3(0, 1, 0),
    offset: new THREE.Vector3(),
  };
}

export interface ApplyTraumaShakeParams {
  basePos: THREE.Vector3;
  baseLook: THREE.Vector3;
  trauma: number;
  time: number;
  outPos: THREE.Vector3;
  outLook: THREE.Vector3;
  scratch: TraumaShakeScratch;
}

/**
 * Applies bounded quadratic trauma shake strictly perpendicular to the camera
 * forward axis (zero zoom stutter) without mutating basePos/baseLook or aliasing outputs.
 */
export function applyTraumaShake({
  basePos,
  baseLook,
  trauma,
  time,
  outPos,
  outLook,
  scratch,
}: ApplyTraumaShakeParams): number {
  outPos.copy(basePos);
  outLook.copy(baseLook);

  const clampedTrauma = Math.max(0, Math.min(1, trauma));
  if (clampedTrauma <= 0.001) {
    return 0;
  }

  const shakeAmt = clampedTrauma * clampedTrauma;
  const sx = (Math.sin(time * 62.3) * 0.55 + Math.cos(time * 97.1) * 0.45) * 0.2 * shakeAmt;
  const sy = (Math.cos(time * 73.7) * 0.55 + Math.sin(time * 112.9) * 0.45) * 0.14 * shakeAmt;
  const roll = (Math.sin(time * 51.2) * 0.65 + Math.cos(time * 83.4) * 0.35) * 0.014 * shakeAmt;

  scratch.forward.subVectors(baseLook, basePos);
  if (scratch.forward.lengthSq() < 1e-6) {
    scratch.forward.set(0, 0, -1);
  } else {
    scratch.forward.normalize();
  }

  // Fallback up vector when camera looks nearly straight down
  if (Math.abs(scratch.forward.dot(scratch.worldUp)) > 0.99) {
    scratch.worldUp.set(0, 0, -1);
  } else {
    scratch.worldUp.set(0, 1, 0);
  }

  scratch.right.crossVectors(scratch.forward, scratch.worldUp).normalize();
  scratch.up.crossVectors(scratch.right, scratch.forward).normalize();

  scratch.offset
    .set(0, 0, 0)
    .addScaledVector(scratch.right, sx)
    .addScaledVector(scratch.up, sy);

  outPos.add(scratch.offset);
  outLook.addScaledVector(scratch.offset, 0.32);

  return roll;
}
