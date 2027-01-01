import { beforeEach, describe, expect, it } from 'vitest';
import { isSpecialtyPull } from '../src/data/types';
import {
  getInspectOrderCards,
  PACKS_PER_BOX,
  usePackStore,
} from '../src/state/packStore';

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

  it('orders cards in pulled order and steps inspected cards with wrap-around on 7- and 8-card packs', () => {
    const rng = deterministicRng();
    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();

    // Rejects outside PACK_SUMMARY
    expect(usePackStore.getState().stepInspectedCard(1)).toBe(false);
    expect(usePackStore.getState().stepInspectedCard(-1)).toBe(false);

    // Test both 7-card standard pack and 8-card double_hit pack
    for (const override of ['standard', 'double_hit'] as const) {
      usePackStore.getState().setDebugOverride(override);
      expect(usePackStore.getState().commitPackToCenter(rng)).toBe(true);
      expect(usePackStore.getState().completeTear()).toBe(true);

      const active = usePackStore.getState().activeCards;
      expect(active).toHaveLength(override === 'double_hit' ? 8 : 7);

      // Still rejects during CARDS_REVEALING
      expect(usePackStore.getState().stepInspectedCard(1)).toBe(false);

      for (const card of active) {
        usePackStore.getState().commitCardFlip(card.instanceId);
        usePackStore.getState().markCardLanded(card.instanceId);
      }
      expect(usePackStore.getState().phase).toBe('PACK_SUMMARY');

      // Rejects when no card is currently inspected
      expect(usePackStore.getState().stepInspectedCard(1)).toBe(false);
      expect(usePackStore.getState().stepInspectedCard(-1)).toBe(false);

      const ordered = getInspectOrderCards(active);
      ordered.forEach((card, i) => {
        expect(card.slotIndex).toBe(i);
        expect(card.spreadIndex).toBe(i);
      });

      // Start at first visual card, step forward full cycle + wrap
      expect(usePackStore.getState().setInspectedCard(ordered[0].instanceId)).toBe(true);
      for (let i = 1; i < ordered.length; i++) {
        expect(usePackStore.getState().stepInspectedCard(1)).toBe(true);
        expect(usePackStore.getState().inspectedCardId).toBe(ordered[i].instanceId);
      }
      expect(usePackStore.getState().stepInspectedCard(1)).toBe(true);
      expect(usePackStore.getState().inspectedCardId).toBe(ordered[0].instanceId);

      // Step backward wraps cleanly to last visual card and traverses in reverse
      expect(usePackStore.getState().stepInspectedCard(-1)).toBe(true);
      expect(usePackStore.getState().inspectedCardId).toBe(
        ordered[ordered.length - 1].instanceId,
      );
      expect(usePackStore.getState().stepInspectedCard(-1)).toBe(true);
      expect(usePackStore.getState().inspectedCardId).toBe(
        ordered[ordered.length - 2].instanceId,
      );
    }
  });

  it('emits special revealCallout for specialty pulls and plain name callout for commons/uncommons', () => {
    const rng = deterministicRng();
    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();
    usePackStore.getState().setDebugOverride('double_hit');
    usePackStore.getState().commitPackToCenter(rng);
    usePackStore.getState().completeTear();

    expect(usePackStore.getState().revealCallout).toBeNull();
    const cards = usePackStore.getState().activeCards;
    let lastCalloutId = 0;

    for (const card of cards) {
      const isSpecial =
        card.card.rarity === 'rare' ||
        card.card.rarity === 'mythic' ||
        card.isGildedFoil ||
        card.frameTreatment !== 'standard';

      usePackStore.getState().commitCardFlip(card.instanceId);
      usePackStore.getState().markCardLanded(card.instanceId);
      const nextCallout = usePackStore.getState().revealCallout;

      expect(nextCallout).not.toBeNull();
      expect(nextCallout!.id).toBeGreaterThan(lastCalloutId);
      expect(nextCallout!.cardName).toBe(card.card.name);

      if (isSpecial) {
        expect(nextCallout!.isSpecial).toBe(true);
        if (card.slotRole === 'double_hit') {
          expect(nextCallout!.badge).toBe('DOUBLE HIT!');
        }
      } else {
        expect(nextCallout!.isSpecial).toBe(false);
        expect(nextCallout!.badge).toBe(
          card.card.rarity === 'uncommon' ? 'UNCOMMON' : 'COMMON',
        );
      }
      lastCalloutId = nextCallout!.id;
    }

    // Inspecting a card clears the floating callout cleanly
    expect(usePackStore.getState().setInspectedCard(cards[0].instanceId)).toBe(true);
    expect(usePackStore.getState().revealCallout).toBeNull();
  });

  it('guards next card flip during Hero Hover Showcase and avoids duplicate revealCallout on landing', () => {
    const rng = deterministicRng();
    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();
    usePackStore.getState().setDebugOverride('mythic_climax');
    usePackStore.getState().commitPackToCenter(rng);
    usePackStore.getState().completeTear();

    const cards = usePackStore.getState().activeCards;
    const mythicIdx = cards.findIndex((c) => c.card.rarity === 'mythic');
    expect(mythicIdx).toBeGreaterThanOrEqual(0);

    // Flip and land cards before the first mythic
    for (let i = 0; i < mythicIdx; i++) {
      expect(usePackStore.getState().commitCardFlip(cards[i].instanceId)).toBe(true);
      expect(usePackStore.getState().markCardLanded(cards[i].instanceId)).toBe(true);
    }

    const mythic = cards[mythicIdx];
    const calloutBefore = usePackStore.getState().revealCallout;
    expect(usePackStore.getState().commitCardFlip(mythic.instanceId)).toBe(true);
    expect(usePackStore.getState().enterCardShowcase(mythic.instanceId)).toBe(true);
    expect(usePackStore.getState().showcasedCardId).toBe(mythic.instanceId);

    const showcaseCallout = usePackStore.getState().revealCallout;
    expect(showcaseCallout).not.toBeNull();
    expect(showcaseCallout!.isSpecial).toBe(true);
    expect(showcaseCallout!.cardName).toBe(mythic.card.name);
    if (calloutBefore) {
      expect(showcaseCallout!.id).toBeGreaterThan(calloutBefore.id);
    }

    // Cannot enter another showcase or flip the next card while showcased
    expect(usePackStore.getState().enterCardShowcase(mythic.instanceId)).toBe(false);
    if (mythicIdx + 1 < cards.length) {
      expect(usePackStore.getState().commitCardFlip(cards[mythicIdx + 1].instanceId)).toBe(false);
    }

    // Place card down -> showcase clears, markCardLanded does not emit a duplicate callout
    expect(usePackStore.getState().placeShowcasedCard()).toBe(true);
    expect(usePackStore.getState().showcasedCardId).toBeNull();
    expect(usePackStore.getState().placeShowcasedCard()).toBe(false);
    expect(usePackStore.getState().markCardLanded(mythic.instanceId)).toBe(true);
    expect(usePackStore.getState().revealCallout).toEqual(showcaseCallout);

    // Next card is now free to flip
    if (mythicIdx + 1 < cards.length) {
      expect(usePackStore.getState().commitCardFlip(cards[mythicIdx + 1].instanceId)).toBe(true);
    }
  });

  it('blocks next flip while a specialty card is ascending while still allowing rapid plain flips', () => {
    const makeRng = (seed: number) => {
      let s = seed;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    usePackStore.getState().openBox();
    usePackStore.getState().completeBoxOpening();

    let foundSeed = -1;
    let startIdx = -1;
    for (let seed = 1; seed <= 100; seed++) {
      usePackStore.getState().forceResetBox();
      usePackStore.getState().openBox();
      usePackStore.getState().completeBoxOpening();
      usePackStore.getState().setDebugOverride('double_hit');
      usePackStore.getState().commitPackToCenter(makeRng(seed));
      usePackStore.getState().completeTear();
      const cards = usePackStore.getState().activeCards;
      for (let i = 0; i <= cards.length - 4; i++) {
        if (
          !isSpecialtyPull(cards[i]) &&
          !isSpecialtyPull(cards[i + 1]) &&
          isSpecialtyPull(cards[i + 2])
        ) {
          foundSeed = seed;
          startIdx = i;
          break;
        }
      }
      if (foundSeed >= 0) break;
    }

    expect(foundSeed).toBeGreaterThan(0);
    const cards = usePackStore.getState().activeCards;

    // Flip and land any cards before the plain-plain-specialty run
    for (let i = 0; i < startIdx; i++) {
      expect(usePackStore.getState().commitCardFlip(cards[i].instanceId)).toBe(true);
      expect(usePackStore.getState().markCardLanded(cards[i].instanceId)).toBe(true);
    }

    // Two plain cards can be flipped rapidly back-to-back without landing first
    const plainA = cards[startIdx];
    const plainB = cards[startIdx + 1];
    expect(usePackStore.getState().commitCardFlip(plainA.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();
    expect(usePackStore.getState().commitCardFlip(plainB.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();

    // Flip specialty card BEFORE landing plainA so we can also verify plainA landing won't clobber its callout
    const specialty = cards[startIdx + 2];
    const afterSpecialty = cards[startIdx + 3];
    expect(usePackStore.getState().commitCardFlip(specialty.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBe(specialty.instanceId);
    expect(usePackStore.getState().showcasedCardId).toBeNull();

    // Attempting to flip the next card while specialty is still ascending is rejected
    expect(usePackStore.getState().commitCardFlip(afterSpecialty.instanceId)).toBe(false);

    // Entering showcase transfers ownership from pendingShowcaseCardId to showcasedCardId
    expect(usePackStore.getState().enterCardShowcase(specialty.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();
    expect(usePackStore.getState().showcasedCardId).toBe(specialty.instanceId);
    const showcaseCallout = usePackStore.getState().revealCallout;
    expect(showcaseCallout?.cardName).toBe(specialty.card.name);

    // Next card flip stays blocked while showcased
    expect(usePackStore.getState().commitCardFlip(afterSpecialty.instanceId)).toBe(false);

    // Earlier plain card landing during active showcase preserves showcase state & callout
    expect(usePackStore.getState().markCardLanded(plainA.instanceId)).toBe(true);
    expect(usePackStore.getState().showcasedCardId).toBe(specialty.instanceId);
    expect(usePackStore.getState().revealCallout).toEqual(showcaseCallout);
    expect(usePackStore.getState().markCardLanded(plainB.instanceId)).toBe(true);
    expect(usePackStore.getState().revealCallout).toEqual(showcaseCallout);

    // Placing showcased card unlocks flipping and prevents re-entering showcase for that card
    expect(usePackStore.getState().placeShowcasedCard()).toBe(true);
    expect(usePackStore.getState().showcasedCardId).toBeNull();
    expect(usePackStore.getState().enterCardShowcase(specialty.instanceId)).toBe(false);
    expect(usePackStore.getState().markCardLanded(specialty.instanceId)).toBe(true);
    expect(usePackStore.getState().commitCardFlip(afterSpecialty.instanceId)).toBe(true);
  });

  it('handles back-to-back specialty cards cleanly to PACK_SUMMARY and clears pendingShowcaseCardId on resets', () => {
    const makeRng = (seed: number) => {
      let s = seed;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    let foundSeed = -1;
    let firstSpecialIdx = -1;
    for (let seed = 1; seed <= 100; seed++) {
      usePackStore.getState().forceResetBox();
      usePackStore.getState().openBox();
      usePackStore.getState().completeBoxOpening();
      usePackStore.getState().setDebugOverride('double_hit');
      usePackStore.getState().commitPackToCenter(makeRng(seed));
      usePackStore.getState().completeTear();
      const cards = usePackStore.getState().activeCards;
      for (let i = 0; i <= cards.length - 2; i++) {
        if (isSpecialtyPull(cards[i]) && isSpecialtyPull(cards[i + 1])) {
          foundSeed = seed;
          firstSpecialIdx = i;
          break;
        }
      }
      if (foundSeed >= 0) break;
    }

    expect(foundSeed).toBeGreaterThan(0);
    const cards = usePackStore.getState().activeCards;

    for (let i = 0; i < firstSpecialIdx; i++) {
      expect(usePackStore.getState().commitCardFlip(cards[i].instanceId)).toBe(true);
      expect(usePackStore.getState().markCardLanded(cards[i].instanceId)).toBe(true);
    }

    const specA = cards[firstSpecialIdx];
    const specB = cards[firstSpecialIdx + 1];

    // Spec A flips -> ascends -> showcases -> user dismisses it
    expect(usePackStore.getState().commitCardFlip(specA.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBe(specA.instanceId);
    expect(usePackStore.getState().commitCardFlip(specB.instanceId)).toBe(false);
    expect(usePackStore.getState().enterCardShowcase(specA.instanceId)).toBe(true);
    expect(usePackStore.getState().placeShowcasedCard()).toBe(true);

    // User immediately flips Spec B BEFORE Spec A finishes gliding to the table
    expect(usePackStore.getState().commitCardFlip(specB.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBe(specB.instanceId);

    // Spec A lands while Spec B is pending showcase -> Spec B's pending lock is preserved
    expect(usePackStore.getState().markCardLanded(specA.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBe(specB.instanceId);

    // Spec B finishes ascent, showcases, is placed, and lands
    expect(usePackStore.getState().enterCardShowcase(specB.instanceId)).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();
    expect(usePackStore.getState().showcasedCardId).toBe(specB.instanceId);
    expect(usePackStore.getState().placeShowcasedCard()).toBe(true);
    expect(usePackStore.getState().markCardLanded(specB.instanceId)).toBe(true);

    // Finish the rest of the pack and confirm clean transition to PACK_SUMMARY
    for (let i = firstSpecialIdx + 2; i < cards.length; i++) {
      const card = cards[i];
      expect(usePackStore.getState().commitCardFlip(card.instanceId)).toBe(true);
      if (isSpecialtyPull(card)) {
        expect(usePackStore.getState().enterCardShowcase(card.instanceId)).toBe(true);
        expect(usePackStore.getState().placeShowcasedCard()).toBe(true);
      }
      expect(usePackStore.getState().markCardLanded(card.instanceId)).toBe(true);
    }

    expect(usePackStore.getState().phase).toBe('PACK_SUMMARY');
    expect(usePackStore.getState().showcasedCardId).toBeNull();
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();

    // Verify commitPackToCenter, dismissFinalSummary, resetBox, and forceResetBox all clear pendingShowcaseCardId
    usePackStore.setState({ pendingShowcaseCardId: 'stale-id' });
    expect(usePackStore.getState().commitPackToCenter(makeRng(99))).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();

    usePackStore.getState().completeTear();
    usePackStore.setState({ pendingShowcaseCardId: 'stale-id-2' });
    usePackStore.getState().forceResetBox();
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();

    usePackStore.setState({ phase: 'PACK_SUMMARY', remainingPacks: 0, pendingShowcaseCardId: 'stale-id-3' });
    expect(usePackStore.getState().dismissFinalSummary()).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();

    usePackStore.setState({ pendingShowcaseCardId: 'stale-id-4' });
    expect(usePackStore.getState().resetBox()).toBe(true);
    expect(usePackStore.getState().pendingShowcaseCardId).toBeNull();
  });
});
