import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  applyTraumaShake,
  computePlaymatBounds,
  computeResponsiveDistance,
  createTraumaShakeScratch,
} from '../src/scene/cameraRig';

describe('cameraRig', () => {
  it('returns exact basePos and baseLook with zero roll when trauma is 0', () => {
    const basePos = new THREE.Vector3(0, 11.18, 5.23);
    const baseLook = new THREE.Vector3(0, 0.08, 0.05);
    const outPos = new THREE.Vector3();
    const outLook = new THREE.Vector3();
    const scratch = createTraumaShakeScratch();

    const roll = applyTraumaShake({
      basePos,
      baseLook,
      trauma: 0,
      time: 1.23,
      outPos,
      outLook,
      scratch,
    });

    expect(roll).toBe(0);
    expect(outPos.equals(basePos)).toBe(true);
    expect(outLook.equals(baseLook)).toBe(true);
  });

  it('never mutates basePos/baseLook, stays bounded, and avoids forward-axis zoom stutter', () => {
    const basePos = new THREE.Vector3(-0.35, 10.68, 5.09);
    const baseLook = new THREE.Vector3(-0.35, 0.1, 0.15);
    const origPos = basePos.clone();
    const origLook = baseLook.clone();
    const forward = new THREE.Vector3().subVectors(baseLook, basePos).normalize();

    const outPos = new THREE.Vector3();
    const outLook = new THREE.Vector3();
    const scratch = createTraumaShakeScratch();
    const delta = new THREE.Vector3();

    for (let i = 0; i < 60; i++) {
      const time = i * 0.07;
      const roll = applyTraumaShake({
        basePos,
        baseLook,
        trauma: 1.0,
        time,
        outPos,
        outLook,
        scratch,
      });

      // Base vectors must remain strictly unmutated
      expect(basePos.equals(origPos)).toBe(true);
      expect(baseLook.equals(origLook)).toBe(true);

      // Displacement must remain tightly bounded (no teleport near origin!)
      const dist = outPos.distanceTo(basePos);
      expect(dist).toBeLessThan(0.3);

      // Zero displacement along camera forward viewing axis (no zoom stutter!)
      delta.subVectors(outPos, basePos);
      expect(Math.abs(delta.dot(forward))).toBeLessThan(1e-6);

      // Roll remains subtle
      expect(Math.abs(roll)).toBeLessThanOrEqual(0.015);
    }
  });

  it('keeps desktop distance unchanged and scales smoothly for portrait mobile', () => {
    const baseDist = 12.25;
    // 16:9 desktop
    expect(computeResponsiveDistance(baseDist, 16 / 9)).toBe(baseDist);
    expect(computeResponsiveDistance(baseDist, 1.45)).toBe(baseDist);

    // 390x844 portrait mobile (~0.462 aspect)
    const mobileDist = computeResponsiveDistance(baseDist, 390 / 844);
    expect(mobileDist).toBeGreaterThan(baseDist * 1.8);
    expect(mobileDist).toBeLessThanOrEqual(baseDist * 2.1);

    // Tablet portrait (768x1024 = 0.75)
    const tabletDist = computeResponsiveDistance(baseDist, 768 / 1024);
    expect(tabletDist).toBeGreaterThan(baseDist);
    expect(tabletDist).toBeLessThan(mobileDist);
  });

  it('sizes unified 16:9 playmat bounds to cover the entire ground frustum across aspect ratios', () => {
    const cases = [16 / 9, 844 / 390, 21 / 9, 390 / 844];
    const pitch = THREE.MathUtils.degToRad(25);
    const tanH = Math.tan(THREE.MathUtils.degToRad(38) / 2);

    for (const aspect of cases) {
      const bounds = computePlaymatBounds(aspect, 25);
      // Exact 16:9 aspect ratio (zero stretching)
      expect(bounds.width / bounds.height).toBeCloseTo(16 / 9, 5);

      const refDist = computeResponsiveDistance(12.25, aspect);
      const camY = 0.08 + refDist * Math.cos(pitch);
      const camZ = 0.05 + refDist * Math.sin(pitch);

      const dyTop = -Math.cos(pitch) + tanH * Math.sin(pitch);
      const dzTop = -Math.sin(pitch) - tanH * Math.cos(pitch);
      const tTop = -camY / dyTop;
      const zMin = camZ + tTop * dzTop;
      const topHalfX = tTop * tanH * aspect;

      const dyBot = -Math.cos(pitch) - tanH * Math.sin(pitch);
      const dzBot = -Math.sin(pitch) + tanH * Math.cos(pitch);
      const zMax = camZ + (-camY / dyBot) * dzBot;

      expect(bounds.width * 0.5).toBeGreaterThan(topHalfX);
      expect(bounds.centerZ - bounds.height * 0.5).toBeLessThan(zMin);
      expect(bounds.centerZ + bounds.height * 0.5).toBeGreaterThan(zMax);
    }
  });
});
