import type { CardDefinition, CardKeyword } from '../data/types';

export type SeatController = 'human' | 'ai';

export interface SeatSetupConfig {
  seatIndex: number;
  name?: string;
  controller: SeatController;
  deckId: string;
  customProtagonistId?: string;
  customHearthId?: string;
  customFoundationIds?: [string, string];
}

export interface MatchOptions {
  seed?: number;
  seat2BonusMode2p?: 'hand6' | 'stability2';
  mistTideVariant?: boolean;
}

export interface RelicInstance {
  uid: string;
  card: CardDefinition;
  exhausted: boolean;
  inkCounters: number;
  triggeredThisRound: boolean;
}

export interface UnitInstance {
  uid: string;
  card: CardDefinition;
  ownerSeat: number;
  isProtagonist: boolean;
  exhausted: boolean;
  frozenRounds: number;
  frozenCanThawEmber: boolean;
  damage: number;
  plusOneCounters: number;
  powerCounters: number;
  resolveCounters: number;
  rootCounter: boolean;
  inkCounters: number;
  tempPower: number;
  tempKeywords: CardKeyword[];
  guardDisabledUntilDusk: boolean;
  cannotAttackHearthThisRound: boolean;
  attachedRelics: RelicInstance[];
  enteredRound: number;
}

export interface LandmarkInstance {
  uid: string;
  card: CardDefinition;
  ownerSeat: number;
  plotIndex: number;
  exhausted: boolean;
  frozenRounds: number;
  damage: number;
  inkCounters: number;
  guardDisabledUntilDusk: boolean;
  indestructibleFromSpellsUntilDusk: boolean;
  attachedRelics: RelicInstance[];
}

export interface HearthState {
  card: CardDefinition;
  stability: number;
  maxStability: number;
  attachedRelics: RelicInstance[];
  triggeredThisRound: boolean;
}

export interface ProtagonistState {
  card: CardDefinition;
  zone: 'haven' | 'battlefield';
  exhausted: boolean;
  redeployTax: number;
  lockedUntilRound: number;
  battlefieldUid: string | null;
}

export interface WardSlotState {
  card: CardDefinition;
  peekedBySeats: number[];
}

export interface RoundDiscounts {
  nextLandmarkOrRelicOrOverbuild: number;
  nextOverbuildExtra: number;
  nextUnitOrRelic: number;
  nextLandmark: number;
  nextWard: number;
  nextWildsUnit: number;
  nextWildsUnitNextRound: number;
  firstRelicOrOverbuildUsed: boolean;
}

export interface PlayerState {
  seatIndex: number;
  name: string;
  deckId: string;
  deckLabel: string;
  controller: SeatController;
  eliminated: boolean;
  prosperity: number;
  passiveProsperityEarned: number;
  activeProsperityEarned: number;
  overbuildsPerformed: number;
  cardsDrawn: number;
  maxEmber: number;
  currentEmber: number;
  hearth: HearthState;
  protagonist: ProtagonistState;
  plots: [LandmarkInstance | null, LandmarkInstance | null, LandmarkInstance | null, LandmarkInstance | null];
  battlefield: UnitInstance[];
  wardSlot: WardSlotState | null;
  hand: CardDefinition[];
  deck: CardDefinition[];
  discard: CardDefinition[];
  passedThisRound: boolean;
  mulliganDone: boolean;
  queuedDawnDraws: number;
  discounts: RoundDiscounts;
  selfLandmarkDamagedThisRound: boolean;
  overbuiltThisRound: boolean;
  inkSpentCountThisRound: number;
  maeveTriggersThisRound: number;
  fennTriggeredThisRound: boolean;
  bramTriggersThisRound: number;
  airborneGuardBlockUntilNextDawn: boolean;
  breakFogLineActiveThisRound: boolean;
  galeCanvasTriggeredThisRound: boolean;
  rimeThreadTriggeredUids: string[];
}

export interface TargetRef {
  kind: 'unit' | 'landmark' | 'hearth' | 'relic';
  seat: number;
  uid?: string;
}

export interface CombatContext {
  attackerSeat: number;
  attackerUid: string;
  defenderSeat: number;
  targetKind: 'unit' | 'landmark' | 'hearth';
  targetUid?: string;
  interceptedByUid?: string;
  attackerPowerPenalty?: number;
  preventDamageToLandmark?: number;
  wardTriggered?: boolean;
}

export type PendingPrompt =
  | {
      kind: 'intercept';
      defenderSeat: number;
      attackerSeat: number;
      attackerUid: string;
      targetKind: 'unit' | 'landmark' | 'hearth';
      targetUid?: string;
      candidateUnitUids: string[];
      combat: CombatContext;
    }
  | {
      kind: 'kestrel_disarm';
      attackerSeat: number;
      defenderSeat: number;
      wardCard: CardDefinition;
      combat: CombatContext;
    }
  | {
      kind: 'ward_redirect';
      defenderSeat: number;
      attackerSeat: number;
      attackerUid: string;
      validTargets: Array<{ kind: 'unit' | 'landmark'; seat: number; uid: string; label: string }>;
      combat: CombatContext;
    }
  | {
      kind: 'top_cards';
      seat: number;
      sourceCardId: string;
      cards: CardDefinition[];
      mode: 'scry1' | 'chronicle3' | 'flare5';
    };

export type MatchPhase = 'MULLIGAN' | 'DAWN' | 'ACTION' | 'DUSK' | 'GAME_OVER';

export interface MatchLogEntry {
  id: number;
  round: number;
  phase: MatchPhase;
  seat?: number;
  tag: 'dawn' | 'action' | 'combat' | 'ward' | 'overbuild' | 'prosperity' | 'dusk' | 'system';
  text: string;
}

export interface MistTideWeather {
  id: string;
  name: string;
  summary: string;
}

export interface MatchState {
  phase: MatchPhase;
  round: number;
  uidCounter: number;
  logCounter: number;
  players: PlayerState[];
  activeSeat: number;
  bellHolderSeat: number;
  bellClaimedThisRound: boolean;
  anyLandmarkDestroyedThisRound: boolean;
  enemyLandmarkDamagedBySeatThisRound: Record<number, boolean>;
  rivalSettlementsDamagedBySeatThisRound: Record<number, number[]>;
  awakeningBonusUsedBySeat: Record<number, number>;
  mistTideVariant: boolean;
  mistTideWeather: MistTideWeather | null;
  pendingPrompt: PendingPrompt | null;
  winnerSeat: number | null;
  victoryReason: 'PROSPERITY' | 'HEARTH_COLLAPSE' | null;
  rngState: number;
  log: MatchLogEntry[];
}

export type MatchAction =
  | { type: 'SUBMIT_MULLIGAN'; seat: number; handIndices: number[] }
  | {
      type: 'PLAY_CARD';
      seat: number;
      handIndex: number;
      plotIndex?: number;
      target?: TargetRef;
      mode?: 'primary' | 'secondary';
    }
  | { type: 'SET_WARD'; seat: number; handIndex: number }
  | { type: 'DEPLOY_PROTAGONIST'; seat: number }
  | { type: 'DECLARE_ATTACK'; seat: number; attackerUid: string; target: TargetRef }
  | {
      type: 'ACTIVATE_ABILITY';
      seat: number;
      sourceKind: 'haven' | 'unit' | 'landmark' | 'relic';
      sourceUid?: string;
      relicUid?: string;
      target?: TargetRef;
      secondaryTarget?: TargetRef;
      mode?: 'primary' | 'secondary';
    }
  | { type: 'CLAIM_BELL_PASS'; seat: number };

export type PromptResponse =
  | { kind: 'intercept'; interceptorUid: string | null }
  | { kind: 'kestrel_disarm'; disarm: boolean }
  | { kind: 'ward_redirect'; target: { kind: 'unit' | 'landmark'; seat: number; uid: string } }
  | { kind: 'top_cards'; pickIndex: number; keepOnTop?: boolean };
