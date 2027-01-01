import { describe, expect, it } from 'vitest';
import { evaluateInspectSwipe } from '../src/ui/inspectSwipe';

describe('evaluateInspectSwipe', () => {
  it('commits swipe left (+1) and swipe right (-1) past responsive distance threshold', () => {
    expect(
      evaluateInspectSwipe({ dx: -72, dy: 4, vx: -120, viewportWidth: 900 }),
    ).toBe(1);
    expect(
      evaluateInspectSwipe({ dx: 72, dy: -6, vx: 120, viewportWidth: 900 }),
    ).toBe(-1);
  });

  it('commits short fast flicks when horizontal velocity matches drag direction', () => {
    expect(
      evaluateInspectSwipe({ dx: -24, dy: 2, vx: -420, viewportWidth: 1280 }),
    ).toBe(1);
    expect(
      evaluateInspectSwipe({ dx: 24, dy: -3, vx: 420, viewportWidth: 1280 }),
    ).toBe(-1);
  });

  it('ignores gentle drags under threshold and flicks with opposite velocity sign', () => {
    expect(
      evaluateInspectSwipe({ dx: -28, dy: 0, vx: -180, viewportWidth: 1000 }),
    ).toBe(0);
    expect(
      evaluateInspectSwipe({ dx: 22, dy: 0, vx: -480, viewportWidth: 1000 }),
    ).toBe(0);
  });

  it('ignores vertical and predominantly diagonal drags', () => {
    expect(
      evaluateInspectSwipe({ dx: -40, dy: 80, vx: -500, viewportWidth: 900 }),
    ).toBe(0);
    expect(
      evaluateInspectSwipe({ dx: 50, dy: 46, vx: 500, viewportWidth: 900 }),
    ).toBe(0);
  });
});
