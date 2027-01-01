import { beforeEach, describe, expect, it } from 'vitest';
import { PACKS_PER_BOX, usePackStore } from '../src/state/packStore';

function deterministicRng(): () => number {
  let s = 2026;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('packStore deterministic FSM', () => {
  beforeEach(() => {
    usePackStore.getState().forceResetBox();
    usePackStore.getState().setDebugOverride('none');
    usePackStore.getState().setStickyOverride(false);
    usePackStore.setState({ boxId: 1, sweepVersion: 0, sweepingOutCards: [] });
  });

  it('rejects invalid transitions from BOX_IDLE', () => {
    const store = usePackStore.getState();
    expect(store.phase).toBe('BOX_IDLE');
    expect(store.completeBoxOpening()).toBe(false);
    expect(store.startPackDrag()).toBe(false);
    expect(store.cancelPackDrag()).toBe(false);
    expect(store.commitPackToCenter()).toBe(false);
    expect(store.completeTear()).toBe(false);
    expect(store.commitCardFlip('missing')).toBe(false);
    expect(store.markCardLanded('missing')).toBe(false);
    expect(store.setInspectedCard(null)).toBe(false);
    expect(store.dismissFinalSummary()).toBe(false);
    expect(store.resetBox()).toBe(false);
  });

  it('supports drag cancel and restores previousPhaseBeforeDrag', () => {
    const store = usePackStore.getState();
    expect(store.openBox()).toBe(true);
    expect(store.completeBoxOpening()).toBe(true);
    expect(usePackStore.getState().phase).toBe('STACK_READY');

    expect(usePackStore.getState().startPackDrag()).toBe(true);
    expect(usePackStore.getState().phase).toBe('PACK_DRAGGING');
    expect(usePackStore.getState().cancelPackDrag()).toBe(true);
    expect(usePackStore.getState().phase).toBe('STACK_READY');
  });

  it('enforces sequential backwards card flipping and auto-transitions to PACK_SUMMARY', () => {
    const rng = deterministicRng();
    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();
    usePackStore.getState().setDebugOverride('double_hit');
    expect(usePackStore.getState().commitPackToCenter(rng)).toBe(true);
    expect(usePackStore.getState().phase).toBe('PACK_TEARING');
    expect(usePackStore.getState().debugOverride).toBe('none'); // one-shot cleared

    expect(usePackStore.getState().completeTear()).toBe(true);
    expect(usePackStore.getState().phase).toBe('CARDS_REVEALING');

    const cards = usePackStore.getState().activeCards;
    expect(cards).toHaveLength(8);

    // Out-of-order flip is rejected
    expect(usePackStore.getState().commitCardFlip(cards[1].instanceId)).toBe(false);
    expect(usePackStore.getState().markCardLanded(cards[0].instanceId)).toBe(false);

    // Flip all cards in exact order; doubleHitRevealed turns true exactly when the shuffled double_hit flips
    const doubleHitIdx = cards.findIndex((c) => c.slotRole === 'double_hit');
    expect(doubleHitIdx).toBeGreaterThanOrEqual(0);
    cards.forEach((card, idx) => {
      expect(usePackStore.getState().commitCardFlip(card.instanceId)).toBe(true);
      expect(usePackStore.getState().commitCardFlip(card.instanceId)).toBe(false);
      if (idx >= doubleHitIdx) {
        expect(usePackStore.getState().doubleHitRevealed).toBe(true);
      } else {
        expect(usePackStore.getState().doubleHitRevealed).toBe(false);
      }
      expect(usePackStore.getState().markCardLanded(card.instanceId)).toBe(true);
    });

    expect(usePackStore.getState().phase).toBe('PACK_SUMMARY');
    expect(usePackStore.getState().setInspectedCard(cards[doubleHitIdx].instanceId)).toBe(true);
    expect(usePackStore.getState().inspectedCardId).toBe(cards[doubleHitIdx].instanceId);
    expect(usePackStore.getState().setInspectedCard('non-existent')).toBe(false);
    expect(usePackStore.getState().setInspectedCard(null)).toBe(true);
  });

  it('cycles through all 8 packs down to BOX_EMPTY and resets cleanly', () => {
    const rng = deterministicRng();
    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();

    for (let packNum = 1; packNum <= PACKS_PER_BOX; packNum++) {
      const prevCards = usePackStore.getState().activeCards;
      expect(usePackStore.getState().commitPackToCenter(rng)).toBe(true);
      expect(usePackStore.getState().openedPackCount).toBe(packNum);
      expect(usePackStore.getState().remainingPacks).toBe(PACKS_PER_BOX - packNum);

      if (packNum > 1) {
        expect(usePackStore.getState().sweepingOutCards).toEqual(prevCards);
      }

      expect(usePackStore.getState().completeTear()).toBe(true);
      const cards = usePackStore.getState().activeCards;
      for (const card of cards) {
        usePackStore.getState().commitCardFlip(card.instanceId);
        usePackStore.getState().markCardLanded(card.instanceId);
      }
      expect(usePackStore.getState().phase).toBe('PACK_SUMMARY');
    }

    // Cannot pull a 9th pack or start drag when empty
    expect(usePackStore.getState().remainingPacks).toBe(0);
    expect(usePackStore.getState().startPackDrag()).toBe(false);
    expect(usePackStore.getState().commitPackToCenter(rng)).toBe(false);

    // Dismiss final summary -> BOX_EMPTY -> resetBox -> BOX_IDLE
    expect(usePackStore.getState().dismissFinalSummary()).toBe(true);
    expect(usePackStore.getState().phase).toBe('BOX_EMPTY');
    expect(usePackStore.getState().resetBox()).toBe(true);
    expect(usePackStore.getState().phase).toBe('BOX_IDLE');
    expect(usePackStore.getState().remainingPacks).toBe(PACKS_PER_BOX);
    expect(usePackStore.getState().openedPackCount).toBe(0);
    expect(usePackStore.getState().boxId).toBe(2);
  });

  it('preserves debugOverride when stickyOverride is enabled', () => {
    const rng = deterministicRng();
    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();
    usePackStore.getState().setStickyOverride(true);
    usePackStore.getState().setDebugOverride('grimoire_showcase');

    usePackStore.getState().commitPackToCenter(rng);
    expect(usePackStore.getState().debugOverride).toBe('grimoire_showcase');
    const bonusCard = usePackStore.getState().activeCards.find((c) => c.slotRole === 'bonus');
    expect(bonusCard?.frameTreatment).toBe('showcase');
  });

  it('toggles hasEnteredTavern cleanly without altering the active FSM phase', () => {
    usePackStore.setState({ hasEnteredTavern: false });
    expect(usePackStore.getState().hasEnteredTavern).toBe(false);
    expect(usePackStore.getState().phase).toBe('BOX_IDLE');

    usePackStore.getState().enterTavern();
    expect(usePackStore.getState().hasEnteredTavern).toBe(true);
    expect(usePackStore.getState().phase).toBe('BOX_IDLE');

    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();
    expect(usePackStore.getState().phase).toBe('STACK_READY');

    usePackStore.getState().returnToEntry();
    expect(usePackStore.getState().hasEnteredTavern).toBe(false);
    expect(usePackStore.getState().phase).toBe('STACK_READY');
  });
});
