import { create } from 'zustand';
import { preloadCardArtForPack } from '../assets/assetLoader';
import { generatePack } from '../data/mockSet';
import {
  getCardEscalationTier,
  isSpecialtyPull,
  type DebugPackOverride,
  type EscalationTier,
  type PackCardInstance,
} from '../data/types';
import { useCollectionStore } from './collectionStore';
import { DEFAULT_TUNING, type TuningConfig } from './tuningConfig';

export type PackPhase =
  | 'BOX_IDLE'
  | 'BOX_OPENING'
  | 'STACK_READY'
  | 'PACK_DRAGGING'
  | 'PACK_TEARING'
  | 'CARDS_REVEALING'
  | 'PACK_SUMMARY'
  | 'BOX_EMPTY';

export interface RevealCallout {
  id: number;
  tier: EscalationTier;
  isSpecial: boolean;
  badge: string;
  cardName: string;
  treatment: string | null;
}

export const PACKS_PER_BOX = 8;

function buildRevealCallout(id: number, instance: PackCardInstance): RevealCallout {
  const tier = getCardEscalationTier(instance);
  const isSpecial = isSpecialtyPull(instance);
  if (!isSpecial) {
    const badge = instance.card.rarity === 'uncommon' ? 'UNCOMMON' : 'COMMON';
    return {
      id,
      tier,
      isSpecial: false,
      badge,
      cardName: instance.card.name,
      treatment: null,
    };
  }

  let badge = 'RARE';
  if (instance.slotRole === 'double_hit') badge = 'DOUBLE HIT!';
  else if (instance.card.rarity === 'mythic') badge = 'MYTHIC';
  else if (instance.card.rarity === 'rare') badge = 'RARE';
  else if (instance.isGildedFoil) badge = 'GILDED FOIL';
  else if (instance.frameTreatment === 'showcase') badge = 'GRIMOIRE SHOWCASE';
  else if (instance.frameTreatment === 'hero') badge = 'HERO PORTRAIT';
  else if (instance.frameTreatment === 'borderless') badge = 'BORDERLESS';

  const parts: string[] = [];
  if (instance.frameTreatment === 'hero' && badge !== 'HERO PORTRAIT') {
    parts.push('Hero Portrait');
  } else if (instance.frameTreatment === 'borderless' && badge !== 'BORDERLESS') {
    parts.push('Full-Bleed Borderless');
  } else if (instance.frameTreatment === 'showcase' && badge !== 'GRIMOIRE SHOWCASE') {
    parts.push('Grimoire Showcase');
  }
  if (instance.isGildedFoil && badge !== 'GILDED FOIL') {
    parts.push('Gilded Foil');
  }

  return {
    id,
    tier,
    isSpecial: true,
    badge,
    cardName: instance.card.name,
    treatment: parts.length > 0 ? parts.join(' · ') : null,
  };
}

export interface PackStoreState {
  hasEnteredTavern: boolean;
  collectionOpen: boolean;
  collectionReturnTarget: 'entry' | 'table';
  phase: PackPhase;
  previousPhaseBeforeDrag: 'STACK_READY' | 'PACK_SUMMARY';
  boxId: number;
  totalPacksInBox: number;
  remainingPacks: number;
  openedPackCount: number;
  activePackId: string | null;
  activeCards: PackCardInstance[];
  sweepingOutCards: PackCardInstance[];
  sweepVersion: number;
  revealedCardIds: string[];
  landedCardIds: string[];
  doubleHitRevealed: boolean;
  inspectedCardId: string | null;
  showcasedCardId: string | null;
  pendingShowcaseCardId: string | null;
  dismissedShowcaseCardIds: string[];
  revealCallout: RevealCallout | null;
  revealCalloutSeq: number;
  tuning: TuningConfig;
  debugOverride: DebugPackOverride;
  stickyOverride: boolean;

  // Tavern entry screen & collection binder navigation
  enterTavern: () => void;
  returnToEntry: () => void;
  openCollection: (source?: 'entry' | 'table') => void;
  closeCollection: () => void;

  // Deterministic FSM transitions
  openBox: () => boolean;
  completeBoxOpening: () => boolean;
  startPackDrag: () => boolean;
  cancelPackDrag: () => boolean;
  commitPackToCenter: (rng?: () => number) => boolean;
  completeTear: () => boolean;
  commitCardFlip: (instanceId: string) => boolean;
  enterCardShowcase: (instanceId: string) => boolean;
  placeShowcasedCard: () => boolean;
  markCardLanded: (instanceId: string) => boolean;
  setInspectedCard: (instanceId: string | null) => boolean;
  stepInspectedCard: (delta: 1 | -1) => boolean;
  dismissFinalSummary: () => boolean;
  resetBox: () => boolean;
  forceResetBox: () => void;

  // Live tuning & debug overrides
  updateTuning: (partial: Partial<TuningConfig>) => void;
  setDebugOverride: (override: DebugPackOverride) => void;
  setStickyOverride: (sticky: boolean) => void;
  clearSweepingCards: (version: number) => void;
}

export function getInspectOrderCards(cards: PackCardInstance[]): PackCardInstance[] {
  return [...cards].sort((a, b) => a.spreadIndex - b.spreadIndex);
}

export const usePackStore = create<PackStoreState>((set, get) => ({
  hasEnteredTavern: false,
  collectionOpen: false,
  collectionReturnTarget: 'table',
  phase: 'BOX_IDLE',
  previousPhaseBeforeDrag: 'STACK_READY',
  boxId: 1,
  totalPacksInBox: PACKS_PER_BOX,
  remainingPacks: PACKS_PER_BOX,
  openedPackCount: 0,
  activePackId: null,
  activeCards: [],
  sweepingOutCards: [],
  sweepVersion: 0,
  revealedCardIds: [],
  landedCardIds: [],
  doubleHitRevealed: false,
  inspectedCardId: null,
  showcasedCardId: null,
  pendingShowcaseCardId: null,
  dismissedShowcaseCardIds: [],
  revealCallout: null,
  revealCalloutSeq: 0,
  tuning: { ...DEFAULT_TUNING },
  debugOverride: 'none',
  stickyOverride: false,

  enterTavern: () => set({ hasEnteredTavern: true }),

  returnToEntry: () => set({ hasEnteredTavern: false, collectionOpen: false, inspectedCardId: null }),

  openCollection: (source) =>
    set((state) => ({
      collectionOpen: true,
      collectionReturnTarget: source ?? (state.hasEnteredTavern ? 'table' : 'entry'),
    })),

  closeCollection: () => set({ collectionOpen: false }),

  openBox: () => {
    if (get().phase !== 'BOX_IDLE') return false;
    set({ phase: 'BOX_OPENING' });
    return true;
  },

  completeBoxOpening: () => {
    if (get().phase !== 'BOX_OPENING') return false;
    set({ phase: 'STACK_READY' });
    return true;
  },

  startPackDrag: () => {
    const { phase, remainingPacks } = get();
    if (
      phase === 'STACK_READY' ||
      (phase === 'PACK_SUMMARY' && remainingPacks > 0)
    ) {
      if (remainingPacks <= 0) return false;
      set({
        phase: 'PACK_DRAGGING',
        previousPhaseBeforeDrag: phase,
        inspectedCardId: null,
      });
      return true;
    }
    return false;
  },

  cancelPackDrag: () => {
    const { phase, previousPhaseBeforeDrag } = get();
    if (phase !== 'PACK_DRAGGING') return false;
    set({ phase: previousPhaseBeforeDrag });
    return true;
  },

  commitPackToCenter: (rng?: () => number) => {
    const state = get();
    const canCommit =
      state.phase === 'PACK_DRAGGING' ||
      state.phase === 'STACK_READY' ||
      (state.phase === 'PACK_SUMMARY' && state.remainingPacks > 0);

    if (!canCommit || state.remainingPacks <= 0) return false;

    const nextOpenedCount = state.openedPackCount + 1;
    const nextPackId = `b${state.boxId}-p${nextOpenedCount}`;
    const nextCards = generatePack({
      packId: nextPackId,
      override: state.debugOverride,
      rng,
      doubleHitChance: state.tuning.doubleHitChance,
    });
    preloadCardArtForPack(nextCards);

    const hasCardsToSweep = state.activeCards.length > 0;
    set({
      phase: 'PACK_TEARING',
      remainingPacks: state.remainingPacks - 1,
      openedPackCount: nextOpenedCount,
      activePackId: nextPackId,
      sweepingOutCards: hasCardsToSweep ? state.activeCards : state.sweepingOutCards,
      sweepVersion: hasCardsToSweep ? state.sweepVersion + 1 : state.sweepVersion,
      activeCards: nextCards,
      revealedCardIds: [],
      landedCardIds: [],
      doubleHitRevealed: false,
      inspectedCardId: null,
      showcasedCardId: null,
      pendingShowcaseCardId: null,
      dismissedShowcaseCardIds: [],
      revealCallout: null,
      debugOverride: state.stickyOverride ? state.debugOverride : 'none',
    });
    return true;
  },

  completeTear: () => {
    if (get().phase !== 'PACK_TEARING') return false;
    set({ phase: 'CARDS_REVEALING' });
    return true;
  },

  commitCardFlip: (instanceId: string) => {
    const {
      phase,
      activeCards,
      revealedCardIds,
      doubleHitRevealed,
      showcasedCardId,
      pendingShowcaseCardId,
    } = get();
    if (
      phase !== 'CARDS_REVEALING' ||
      showcasedCardId !== null ||
      pendingShowcaseCardId !== null
    ) {
      return false;
    }
    const expectedNext = activeCards[revealedCardIds.length];
    if (!expectedNext || expectedNext.instanceId !== instanceId) return false;

    set({
      revealedCardIds: [...revealedCardIds, instanceId],
      doubleHitRevealed:
        doubleHitRevealed || expectedNext.slotRole === 'double_hit',
      pendingShowcaseCardId: isSpecialtyPull(expectedNext) ? instanceId : null,
    });
    useCollectionStore.getState().recordPulledCard(expectedNext);
    return true;
  },

  enterCardShowcase: (instanceId: string) => {
    const {
      phase,
      activeCards,
      revealedCardIds,
      landedCardIds,
      showcasedCardId,
      pendingShowcaseCardId,
      dismissedShowcaseCardIds,
      revealCalloutSeq,
    } = get();
    if (phase !== 'CARDS_REVEALING') return false;
    if (showcasedCardId !== null) return false;
    if (!revealedCardIds.includes(instanceId)) return false;
    if (landedCardIds.includes(instanceId)) return false;
    if (dismissedShowcaseCardIds.includes(instanceId)) return false;

    const cardInstance = activeCards.find((card) => card.instanceId === instanceId);
    if (!cardInstance) return false;

    const nextSeq = revealCalloutSeq + 1;
    const maybeCallout = buildRevealCallout(nextSeq, cardInstance);

    set({
      showcasedCardId: instanceId,
      pendingShowcaseCardId:
        pendingShowcaseCardId === instanceId ? null : pendingShowcaseCardId,
      ...(maybeCallout
        ? { revealCallout: maybeCallout, revealCalloutSeq: nextSeq }
        : {}),
    });
    return true;
  },

  placeShowcasedCard: () => {
    const {
      phase,
      showcasedCardId,
      pendingShowcaseCardId,
      dismissedShowcaseCardIds,
    } = get();
    if (phase !== 'CARDS_REVEALING' || showcasedCardId === null) return false;
    set({
      showcasedCardId: null,
      pendingShowcaseCardId:
        pendingShowcaseCardId === showcasedCardId ? null : pendingShowcaseCardId,
      dismissedShowcaseCardIds: dismissedShowcaseCardIds.includes(showcasedCardId)
        ? dismissedShowcaseCardIds
        : [...dismissedShowcaseCardIds, showcasedCardId],
    });
    return true;
  },

  markCardLanded: (instanceId: string) => {
    const {
      phase,
      activeCards,
      revealedCardIds,
      landedCardIds,
      showcasedCardId,
      pendingShowcaseCardId,
      dismissedShowcaseCardIds,
      revealCalloutSeq,
    } = get();
    if (phase !== 'CARDS_REVEALING') return false;
    if (!revealedCardIds.includes(instanceId)) return false;
    if (landedCardIds.includes(instanceId)) return false;

    const landedInstance = activeCards.find((card) => card.instanceId === instanceId);
    const nextLanded = [...landedCardIds, instanceId];
    const allLanded =
      activeCards.length > 0 && nextLanded.length >= activeCards.length;

    const alreadyAnnounced = dismissedShowcaseCardIds.includes(instanceId);
    const nextSeq = revealCalloutSeq + 1;
    const maybeCallout =
      !alreadyAnnounced &&
      landedInstance &&
      (showcasedCardId === null || showcasedCardId === instanceId)
        ? buildRevealCallout(nextSeq, landedInstance)
        : null;

    set({
      landedCardIds: nextLanded,
      phase: allLanded ? 'PACK_SUMMARY' : 'CARDS_REVEALING',
      showcasedCardId: showcasedCardId === instanceId ? null : showcasedCardId,
      pendingShowcaseCardId:
        pendingShowcaseCardId === instanceId ? null : pendingShowcaseCardId,
      ...(maybeCallout
        ? { revealCallout: maybeCallout, revealCalloutSeq: nextSeq }
        : {}),
    });
    if (allLanded) {
      useCollectionStore.getState().recordPackCompleted();
    }
    return true;
  },

  setInspectedCard: (instanceId: string | null) => {
    const { phase, activeCards } = get();
    if (phase !== 'PACK_SUMMARY') return false;
    if (
      instanceId !== null &&
      !activeCards.some((card) => card.instanceId === instanceId)
    ) {
      return false;
    }
    set({
      inspectedCardId: instanceId,
      ...(instanceId !== null ? { revealCallout: null } : {}),
    });
    return true;
  },

  stepInspectedCard: (delta: 1 | -1) => {
    const { phase, activeCards, inspectedCardId } = get();
    if (phase !== 'PACK_SUMMARY' || !inspectedCardId || activeCards.length <= 1) {
      return false;
    }
    const ordered = getInspectOrderCards(activeCards);
    const curIdx = ordered.findIndex((card) => card.instanceId === inspectedCardId);
    if (curIdx < 0) return false;
    const nextIdx = (curIdx + delta + ordered.length) % ordered.length;
    set({ inspectedCardId: ordered[nextIdx].instanceId });
    return true;
  },

  dismissFinalSummary: () => {
    const { phase, remainingPacks, activeCards, sweepVersion } = get();
    if (phase !== 'PACK_SUMMARY' || remainingPacks > 0) return false;
    set({
      phase: 'BOX_EMPTY',
      sweepingOutCards: activeCards,
      sweepVersion: activeCards.length > 0 ? sweepVersion + 1 : sweepVersion,
      activeCards: [],
      revealedCardIds: [],
      landedCardIds: [],
      doubleHitRevealed: false,
      inspectedCardId: null,
      showcasedCardId: null,
      pendingShowcaseCardId: null,
      dismissedShowcaseCardIds: [],
      revealCallout: null,
    });
    return true;
  },

  resetBox: () => {
    if (get().phase !== 'BOX_EMPTY') return false;
    set((state) => ({
      phase: 'BOX_IDLE',
      previousPhaseBeforeDrag: 'STACK_READY',
      boxId: state.boxId + 1,
      remainingPacks: PACKS_PER_BOX,
      openedPackCount: 0,
      activePackId: null,
      activeCards: [],
      sweepingOutCards: [],
      revealedCardIds: [],
      landedCardIds: [],
      doubleHitRevealed: false,
      inspectedCardId: null,
      showcasedCardId: null,
      pendingShowcaseCardId: null,
      dismissedShowcaseCardIds: [],
      revealCallout: null,
    }));
    return true;
  },

  forceResetBox: () => {
    set((state) => ({
      phase: 'BOX_IDLE',
      previousPhaseBeforeDrag: 'STACK_READY',
      boxId: state.boxId + 1,
      remainingPacks: PACKS_PER_BOX,
      openedPackCount: 0,
      activePackId: null,
      activeCards: [],
      sweepingOutCards: [],
      sweepVersion: state.sweepVersion + 1,
      revealedCardIds: [],
      landedCardIds: [],
      doubleHitRevealed: false,
      inspectedCardId: null,
      showcasedCardId: null,
      pendingShowcaseCardId: null,
      dismissedShowcaseCardIds: [],
      revealCallout: null,
    }));
  },

  updateTuning: (partial) => {
    set((state) => ({
      tuning: { ...state.tuning, ...partial },
    }));
  },

  setDebugOverride: (debugOverride) => set({ debugOverride }),

  setStickyOverride: (stickyOverride) => set({ stickyOverride }),

  clearSweepingCards: (version) => {
    if (get().sweepVersion === version) {
      set({ sweepingOutCards: [] });
    }
  },
}));
