import { create } from 'zustand';
import { preloadCardArtForPack } from '../assets/assetLoader';
import { generatePack } from '../data/mockSet';
import type { DebugPackOverride, PackCardInstance } from '../data/types';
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

export const PACKS_PER_BOX = 8;

export interface PackStoreState {
  hasEnteredTavern: boolean;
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
  tuning: TuningConfig;
  debugOverride: DebugPackOverride;
  stickyOverride: boolean;

  // Tavern entry screen navigation
  enterTavern: () => void;
  returnToEntry: () => void;

  // Deterministic FSM transitions
  openBox: () => boolean;
  completeBoxOpening: () => boolean;
  startPackDrag: () => boolean;
  cancelPackDrag: () => boolean;
  commitPackToCenter: (rng?: () => number) => boolean;
  completeTear: () => boolean;
  commitCardFlip: (instanceId: string) => boolean;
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
  tuning: { ...DEFAULT_TUNING },
  debugOverride: 'none',
  stickyOverride: false,

  enterTavern: () => set({ hasEnteredTavern: true }),

  returnToEntry: () => set({ hasEnteredTavern: false, inspectedCardId: null }),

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
    const { phase, activeCards, revealedCardIds, doubleHitRevealed } = get();
    if (phase !== 'CARDS_REVEALING') return false;
    const expectedNext = activeCards[revealedCardIds.length];
    if (!expectedNext || expectedNext.instanceId !== instanceId) return false;

    set({
      revealedCardIds: [...revealedCardIds, instanceId],
      doubleHitRevealed:
        doubleHitRevealed || expectedNext.slotRole === 'double_hit',
    });
    return true;
  },

  markCardLanded: (instanceId: string) => {
    const { phase, activeCards, revealedCardIds, landedCardIds } = get();
    if (phase !== 'CARDS_REVEALING') return false;
    if (!revealedCardIds.includes(instanceId)) return false;
    if (landedCardIds.includes(instanceId)) return false;

    const nextLanded = [...landedCardIds, instanceId];
    const allLanded =
      activeCards.length > 0 && nextLanded.length >= activeCards.length;

    set({
      landedCardIds: nextLanded,
      phase: allLanded ? 'PACK_SUMMARY' : 'CARDS_REVEALING',
    });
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
    set({ inspectedCardId: instanceId });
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
