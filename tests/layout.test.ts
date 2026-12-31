import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  CARD_DIMS,
  CARD_STACK_ANCHOR,
  getCardStackSlotTransform,
  getSpreadSlotTransform,
  HELD_DECK_ROT,
} from '../src/scene/layout';

describe('held left-hand deck layout', () => {
  it('hovers clearly above the playmat and tilts toward the camera', () => {
    expect(CARD_STACK_ANCHOR[1]).toBeGreaterThan(1.0);
    expect(HELD_DECK_ROT[0]).toBeGreaterThan(-Math.PI / 2);
    expect(HELD_DECK_ROT[0]).toBeLessThan(0);
  });

  it('stacks slot 0 above slot total-1 flush along the tilted deck normal', () => {
    const total = 8;
    const top = getCardStackSlotTransform(0, total);
    const bottom = getCardStackSlotTransform(total - 1, total);

    const normal = new THREE.Vector3(0, 0, -1)
      .applyEuler(new THREE.Euler(...HELD_DECK_ROT, 'XYZ'))
      .normalize();

    const delta = new THREE.Vector3(
      top.pos[0] - bottom.pos[0],
      top.pos[1] - bottom.pos[1],
      top.pos[2] - bottom.pos[2],
    );

    const expectedStackHeight = (total - 1) * (CARD_DIMS.thickness + 0.008);
    expect(delta.dot(normal)).toBeCloseTo(expectedStackHeight, 2);
    expect(top.pos[1]).toBeGreaterThan(bottom.pos[1]);
    expect(top.pos[2]).toBeGreaterThan(bottom.pos[2]);
  });

  it('keeps hovering deck clear to the left of 7-card and 8-card spreads', () => {
    const topCard = getCardStackSlotTransform(0, 8);
    const heldRightEdge = topCard.pos[0] + CARD_DIMS.width * 0.5;

    // 7-card spread
    for (let i = 0; i < 7; i++) {
      const slot = getSpreadSlotTransform(i, false);
      const slotLeftEdge = slot.pos[0] - (CARD_DIMS.width * slot.scale) * 0.5;
      expect(heldRightEdge).toBeLessThan(slotLeftEdge);
    }

    // 8-card Double-Hit spread
    for (let i = 0; i < 8; i++) {
      const slot = getSpreadSlotTransform(i, true);
      const slotLeftEdge = slot.pos[0] - (CARD_DIMS.width * slot.scale) * 0.5;
      expect(heldRightEdge).toBeLessThan(slotLeftEdge);
    }
  });
});
