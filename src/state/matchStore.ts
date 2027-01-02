import { create } from 'zustand';
import { chooseAiAction, chooseAiMulligan, chooseAiPromptResponse } from '../game/aiBot';
import { applyAction, applyPromptResponse, cloneMatchState, createMatch } from '../game/matchEngine';
import type {
  MatchAction,
  MatchOptions,
  MatchState,
  PromptResponse,
  SeatSetupConfig,
} from '../game/matchTypes';

export type AiPacing = 'auto' | 'fast' | 'manual';

export const DEFAULT_2P_SETUP: SeatSetupConfig[] = [
  { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
  { seatIndex: 1, controller: 'ai', deckId: 'deck-2-smelter-cinder-veil' },
];

export const DEFAULT_4P_SETUP: SeatSetupConfig[] = [
  { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
  { seatIndex: 1, controller: 'ai', deckId: 'deck-2-smelter-cinder-veil' },
  { seatIndex: 2, controller: 'ai', deckId: 'deck-3-bough-fog-wilds' },
  { seatIndex: 3, controller: 'ai', deckId: 'deck-4-living-folio-sanctuary' },
];

export interface MatchStoreState {
  sandboxOpen: boolean;
  setupOpen: boolean;
  match: MatchState | null;
  lastError: string | null;
  aiPacing: AiPacing;
  lastSeatSetup: SeatSetupConfig[];
  lastOptions: MatchOptions;

  openSandbox: () => void;
  closeSandbox: () => void;
  setSetupOpen: (open: boolean) => void;
  setAiPacing: (pacing: AiPacing) => void;
  startNewMatch: (seats: SeatSetupConfig[], options?: MatchOptions) => void;
  rematch: () => void;
  dispatchAction: (action: MatchAction) => boolean;
  answerPrompt: (response: PromptResponse) => boolean;
  stepAiTurn: () => boolean;
  simulateFullRound: () => void;
  simulateMatchToCompletion: () => void;
  clearError: () => void;
}

function advanceAiInDraft(draft: MatchState, maxSteps: number): boolean {
  let progressed = false;
  for (let i = 0; i < maxSteps; i++) {
    if (draft.phase === 'GAME_OVER') break;
    if (draft.pendingPrompt) {
      const p = draft.pendingPrompt;
      const seat =
        p.kind === 'intercept'
          ? p.defenderSeat
          : p.kind === 'ward_redirect'
            ? p.defenderSeat
            : p.kind === 'kestrel_disarm'
              ? p.attackerSeat
              : p.seat;
      if (draft.players[seat]?.controller !== 'ai') break;
      const res = applyPromptResponse(draft, chooseAiPromptResponse(draft, p));
      if (!res.ok) break;
      progressed = true;
      continue;
    }
    if (draft.phase === 'MULLIGAN') {
      const pendingAi = draft.players.find((pl) => !pl.mulliganDone && pl.controller === 'ai');
      if (!pendingAi) break;
      applyAction(draft, {
        type: 'SUBMIT_MULLIGAN',
        seat: pendingAi.seatIndex,
        handIndices: chooseAiMulligan(pendingAi),
      });
      progressed = true;
      continue;
    }
    if (draft.phase === 'ACTION') {
      const active = draft.players[draft.activeSeat];
      if (!active || active.controller !== 'ai') break;
      const action = chooseAiAction(draft, active.seatIndex);
      const res = applyAction(draft, action);
      if (!res.ok) {
        applyAction(draft, { type: 'CLAIM_BELL_PASS', seat: active.seatIndex });
      }
      progressed = true;
      continue;
    }
    break;
  }
  return progressed;
}

export const useMatchStore = create<MatchStoreState>((set, get) => ({
  sandboxOpen: false,
  setupOpen: true,
  match: null,
  lastError: null,
  aiPacing: 'auto',
  lastSeatSetup: DEFAULT_2P_SETUP,
  lastOptions: { seed: 2027, seat2BonusMode2p: 'hand6', mistTideVariant: false },

  openSandbox: () => set({ sandboxOpen: true }),
  closeSandbox: () => set({ sandboxOpen: false }),
  setSetupOpen: (open) => set({ setupOpen: open }),
  setAiPacing: (aiPacing) => set({ aiPacing }),
  clearError: () => set({ lastError: null }),

  startNewMatch: (seats, options = {}) => {
    const mergedOpts: MatchOptions = {
      seed: options.seed ?? Math.floor(Date.now() & 0xfffff),
      seat2BonusMode2p: options.seat2BonusMode2p ?? 'hand6',
      mistTideVariant: options.mistTideVariant ?? false,
    };
    const match = createMatch(seats, mergedOpts);
    // Auto-submit mulligan for AI seats right away
    advanceAiInDraft(match, 8);
    set({
      match,
      setupOpen: false,
      lastError: null,
      lastSeatSetup: seats.map((s) => ({ ...s })),
      lastOptions: mergedOpts,
    });
  },

  rematch: () => {
    const { lastSeatSetup, lastOptions } = get();
    get().startNewMatch(lastSeatSetup, {
      ...lastOptions,
      seed: Math.floor(Date.now() & 0xfffff),
    });
  },

  dispatchAction: (action) => {
    const current = get().match;
    if (!current) return false;
    const draft = cloneMatchState(current);
    const res = applyAction(draft, action);
    if (!res.ok) {
      set({ lastError: res.error ?? 'Illegal action.' });
      return false;
    }
    set({ match: draft, lastError: null });
    return true;
  },

  answerPrompt: (response) => {
    const current = get().match;
    if (!current) return false;
    const draft = cloneMatchState(current);
    const res = applyPromptResponse(draft, response);
    if (!res.ok) {
      set({ lastError: res.error ?? 'Invalid response.' });
      return false;
    }
    set({ match: draft, lastError: null });
    return true;
  },

  stepAiTurn: () => {
    const current = get().match;
    if (!current) return false;
    const draft = cloneMatchState(current);
    const moved = advanceAiInDraft(draft, 1);
    if (moved) set({ match: draft, lastError: null });
    return moved;
  },

  simulateFullRound: () => {
    const current = get().match;
    if (!current || current.phase === 'GAME_OVER') return;
    const draft = cloneMatchState(current);
    const startRound = draft.round;

    for (let i = 0; i < 160; i++) {
      if (draft.phase === 'GAME_OVER' || draft.round > startRound) break;
      if (draft.pendingPrompt) {
        applyPromptResponse(draft, chooseAiPromptResponse(draft, draft.pendingPrompt));
        continue;
      }
      if (draft.phase === 'MULLIGAN') {
        const pending = draft.players.find((p) => !p.mulliganDone);
        if (!pending) break;
        applyAction(draft, {
          type: 'SUBMIT_MULLIGAN',
          seat: pending.seatIndex,
          handIndices: chooseAiMulligan(pending),
        });
        continue;
      }
      if (draft.phase === 'ACTION') {
        const active = draft.players[draft.activeSeat];
        const act = chooseAiAction(draft, active.seatIndex);
        if (!applyAction(draft, act).ok) {
          applyAction(draft, { type: 'CLAIM_BELL_PASS', seat: active.seatIndex });
        }
        continue;
      }
      break;
    }
    set({ match: draft, lastError: null });
  },

  simulateMatchToCompletion: () => {
    const current = get().match;
    if (!current || current.phase === 'GAME_OVER') return;
    const draft = cloneMatchState(current);

    for (let i = 0; i < 2000; i++) {
      if (draft.phase === 'GAME_OVER' || draft.round > 40) break;
      if (draft.pendingPrompt) {
        applyPromptResponse(draft, chooseAiPromptResponse(draft, draft.pendingPrompt));
        continue;
      }
      if (draft.phase === 'MULLIGAN') {
        const pending = draft.players.find((p) => !p.mulliganDone);
        if (!pending) break;
        applyAction(draft, {
          type: 'SUBMIT_MULLIGAN',
          seat: pending.seatIndex,
          handIndices: chooseAiMulligan(pending),
        });
        continue;
      }
      if (draft.phase === 'ACTION') {
        const active = draft.players[draft.activeSeat];
        const act = chooseAiAction(draft, active.seatIndex);
        if (!applyAction(draft, act).ok) {
          applyAction(draft, { type: 'CLAIM_BELL_PASS', seat: active.seatIndex });
        }
        continue;
      }
      break;
    }
    set({ match: draft, lastError: null });
  },
}));
